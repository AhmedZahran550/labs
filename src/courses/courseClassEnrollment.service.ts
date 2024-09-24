import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { Course } from 'src/database/entities/course.entity';
import { Class } from 'src/database/entities/class.entity';
import { User } from 'src/database/entities/user.entity'; // Assuming you have a User entity
import { CoursesService } from 'src/courses/courses.service';
import { UserDto } from '../common/models/user.model';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { v4 as uuid } from 'uuid';
import { CourseClass } from 'src/database/entities/courseClass.entity';
import { UserClass } from 'src/database/entities/userClass.entity';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';

@Injectable()
export class CourseClassEnrollmentService {
  constructor(
    @InjectRepository(Class)
    private classRepository: Repository<Class>,
    private coursesService: CoursesService,
    private dataSource: DataSource,
  ) {}

  async enrollClass(courseId: string, classId: string): Promise<Course> {
    // Load the course with its related courseClasses and users
    const course = await this.coursesService.findOne(courseId, {
      relations: ['courseClasses', 'courseClasses.class', 'users'],
  });
    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Load the class entity
    const classEntity = await this.classRepository.findOne({ where: { id: classId } });
    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${classId} not found`);
    }

    // Load the UserClass entries related to this class to get the students (users)
    const userClassEntries = await this.dataSource
      .getRepository(UserClass)
      .createQueryBuilder('user_class')
      .innerJoinAndSelect('user_class.user', 'user') // Join with the User entity
      .where('user_class.class_id = :classId', { classId }) // Use classId as a parameter
      .getMany();

    // Extract the users (students) from the UserClass entries
    const students = userClassEntries.map((userClass) => userClass.user);

    // Check if the course-class relationship already exists
    let newCourseClass = course.courseClasses.find((cc) => cc.class.id === classId);
    if (!newCourseClass) {
      newCourseClass = new CourseClass({
        course: course,
        class: classEntity,
        createdBy: course.createdBy, // Use the createdBy of the course
      });
    }

    // Start the transaction using a query runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Save the new CourseClass relationship, if needed
      if (!newCourseClass.id) {
        newCourseClass = await queryRunner.manager.save(CourseClass, newCourseClass);
      }

      // Get the list of student IDs
      const studentIds = students.map((student) => student.id);

      // Fetch all existing student-course relationships for the students of this class in a single query
      const existingStudentCourses = await queryRunner.manager.find(StudentCourse, {
        where: {
          course: { id: courseId },
          user: { id: In(studentIds) },
        },
        relations: ['user'], // Load the related users (students)
      });

      // Create a map of existing student-course records for quick lookup
      const existingStudentCourseMap = new Map(
        existingStudentCourses.map((studentCourse) => [studentCourse.user.id, studentCourse]),
      );

      // Prepare to create or update student-course relationships
      const studentCourses = [];
      for (const userClassEntry of userClassEntries) {
        const student = userClassEntry.user;

        let studentCourse = existingStudentCourseMap.get(student.id);

        if (studentCourse) {
          // If the student is already enrolled, update the courseClass and userClass
          studentCourse.courseClass = newCourseClass;
          studentCourse.userClass = userClassEntry; // Link the userClass to the studentCourse
        } else {
          // If the student is not enrolled, create a new StudentCourse
          studentCourse = queryRunner.manager.create(StudentCourse, {
            id: uuid(),
            createdBy: course.createdBy, // Use the createdBy of the course
            user: student,
            course: course,
            courseClass: newCourseClass,
            userClass: userClassEntry, // Associate the UserClass entry
          });
        }
        studentCourses.push(studentCourse);
      }

      // Save all new or updated StudentCourse records in one go
      if (studentCourses.length > 0) {
        await queryRunner.manager.save(StudentCourse, studentCourses);
      }

      // **Prepare and send notifications**
      const notifications = studentCourses.map((studentCourse) => ({
        id: uuid(),
        createdBy: course.createdBy,
        user: studentCourse.user,
        title: 'Enrollment Confirmation',
        url: `courses/${courseId}`,
        type: NotificationType.COURSE_ASSIGNMENT,
        content: `You have been enrolled in the course "${course.name}".`,
      }));

      // Bulk insert notifications
      await queryRunner.manager.save(Notification, notifications);

      // Commit the transaction
      await queryRunner.commitTransaction();

      return course;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }

  async removeClass(courseId: string, classId: string, owner: UserDto): Promise<Course> {
    const course = await this.coursesService.findOne(courseId,{
      where: { createdBy: owner.id },
      relations: [
        'courseClasses',
        'courseClasses.class',
        'courseClasses.studentCourses', // Load studentCourses relation
        'courseClasses.studentCourses.user', // Load user relation in studentCourses
        'users',
      ],
    });

    const courseClassToRemove = course.courseClasses.find((cc) => cc.class.id === classId);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      // Prepare notifications for removal
      const notifications = courseClassToRemove.studentCourses.map((studentCourse) => ({
        id: uuid(),
        createdBy: course.createdBy,
        user: studentCourse.user,
        title: 'Course Removal Notification',
        url: `courses/`,
        type: NotificationType.COURSE_ASSIGNMENT,
        content: `You have been removed from the course "${course.name}".`,
      }));

      // Bulk insert notifications
      await queryRunner.manager.save(Notification, notifications);

      // Remove the CourseClass record (this should cascade delete related StudentCourse records)
      await queryRunner.manager.remove(CourseClass, courseClassToRemove);

      // Commit the transaction
      await queryRunner.commitTransaction();

      return;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }

  async getClassesUnderCourse(courseId: string): Promise<Class[]> {
    // Load the course with its related courseClasses and their associated classes
    const course = await this.coursesService.findOne(courseId, {
      relations: ['courseClasses', 'courseClasses.class'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Extract the classes from the courseClasses relationship
    const classes = course.courseClasses.map((courseClass) => courseClass.class);

    return classes;
  }
}
