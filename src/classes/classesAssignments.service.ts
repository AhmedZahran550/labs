import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CourseClassEnrollmentService } from 'src/courses/courseClassEnrollment.service';
import { CoursesService } from 'src/courses/courses.service';
import { handleError } from 'src/database/db.errors';
import { Class } from 'src/database/entities/class.entity';
import { Course, CourseType } from 'src/database/entities/course.entity';
import { CourseLab, LabSubject, ProgrammingType } from 'src/database/entities/courseLab.entity';
import { UsersService } from 'src/users/users.service';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { CreateClassAssignmentDto } from './dto/create-class-assignment.dto';
import { CourseStatus } from 'src/courses/dto/create-course.dto';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { ExercisesService } from 'src/exercises/exercises.service';
import { PaginateQuery } from 'nestjs-paginate';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { UserClass } from 'src/database/entities/userClass.entity';
import { UpdateClassAssignmentDto } from './dto/update-class-assignment.dto';

@Injectable()
export class ClassesAssignmentsService {
  constructor(
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectRepository(CourseLab)
    private readonly courseLabRepository: Repository<CourseLab>,
    private readonly dataSource: DataSource,
    private readonly ExerciseService: ExercisesService,
  ) {}

  async create(createClassAssignmentDto: CreateClassAssignmentDto, teacherUserId: string) {
    const {
      name,
      desc,
      experiment: { id, name: experimentName, startDate, endDate, timeRef, programming, modes, accessibility },
    } = createClassAssignmentDto;

    const uid = uuid();
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Load the class with its students
      const existClass = await queryRunner.manager.findOne(Class, {
        where: { id: createClassAssignmentDto.classId },
      });

      // Use QueryBuilder to load UserClass entries along with related User entities
      const userClassEntries = await queryRunner.manager
        .getRepository(UserClass)
        .createQueryBuilder('userClass')
        .innerJoinAndSelect('userClass.user', 'user') // Join with User entity
        .where('userClass.class = :classId', { classId: existClass.id }) // Filter by class ID
        .getMany();

      const students = userClassEntries.map((userClass) => userClass.user);

      // Determine the lab type based on lab id
      let labType: LabSubject;
      if (id.startsWith('ph_')) {
        labType = LabSubject.physics;
      } else if (id.startsWith('ch_')) {
        labType = LabSubject.chemistry;
      } else if (id.startsWith('bi_')) {
        labType = LabSubject.biology;
      }
      const createdCourse = queryRunner.manager.create(Course, {
        id: uid,
        class: existClass, // Assign the Class entity directly
        name: name,
        desc: desc,
        courseType: 'assignment',
        numberOfLabs: 1,
        status: CourseStatus.ONLINE,
        experimentOptions: {
          modes: modes,
          accessibility: accessibility,
          programming: programming,
        },
        startDate: startDate,
        endDate: endDate,
        badgePercent: 80, // Example static data
        createdBy: teacherUserId,
        weights: {
          steps: 4,
          prequiz: 3,
          postquiz: 3,
          inputs: 2,
          components: 3,
          codingSkills: 3,
          exploration: 2,
          discipline: 2,
          timeManagement: 2,
        },
        scorePerTrail: {
          secondTrail: 70,
          thirdTrail: 40,
        },
        timeRef: {
          timeDisciplineDrops: { firstDrop: 3, secondDrop: 30, thirdDrop: 60 },
          timeManagementDrops: { firstDrop: 30, secondDrop: 60, thirdDrop: 80 },
        },
        users: [], // Initially no users
      });

      const savedCourse = await queryRunner.manager.save(createdCourse);
      const courseLab = queryRunner.manager.create(CourseLab, {
        id: uuid(),
        subject: labType,
        name: experimentName,
        startDate: startDate,
        endDate: endDate,
        createdBy: teacherUserId,
        course: savedCourse,
        lab: { id: id },
        timeRef: timeRef, // Add the timeRef object from DTO
        programmingType: null, //programming.type as ProgrammingType, // Add the programming type from DTO
      });
      await queryRunner.manager.save(courseLab);

      const studentCourses = [];
      const notifications = [];
      for (const student of students) {
        // Find corresponding UserClass entry
        const userClass = userClassEntries.find((uc) => uc.user.id === student.id);

        if (!savedCourse.users.some((user) => user.id === student.id)) {
          const studentCourse = queryRunner.manager.create(StudentCourse, {
            id: uuid(),
            createdBy: savedCourse.createdBy,
            user: student,
            course: savedCourse,
            userClass: userClass, // Link the UserClass entry to StudentCourse
          });
          studentCourses.push(studentCourse);

          // Create notification for each student
          const notification = queryRunner.manager.create(Notification, {
            id: uuid(),
            title: 'Class Assignment Enrollment Confirmation',
            content: `You have been enrolled in the assignment "${savedCourse.name}".`,
            url: `courses/${savedCourse.id}`,
            createdBy: teacherUserId,
            type: NotificationType.CLASS_ASSIGNMENT,
            user: student,
          });
          notifications.push(notification);
        }
      }

      await queryRunner.manager.save(StudentCourse, studentCourses);
      await queryRunner.manager.save(Notification, notifications);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleError(error);
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }

  async findAll(classId: string): Promise<any[]> {
    const courseLabs = await this.courseLabRepository
      .createQueryBuilder('courseLab')
      .innerJoinAndSelect('courseLab.course', 'course')
      .innerJoinAndSelect('courseLab.lab', 'lab')
      .innerJoinAndSelect('course.class', 'class')
      .where('class.id = :classId', { classId })
      .getMany();

    return courseLabs.map((cl) => ({
      ...cl.course,
      lab: cl.lab,
    }));
  }

  async findOne(classId: string, assignmentId: string): Promise<Course> {
    // Find a specific assignment by classId and assignmentId
    const course = await this.courseRepository.findOne({
      where: { id: assignmentId },
      relations: ['courseLabs', 'courseLabs.lab'],
    });

    if (!course) {
      throw new NotFoundException('Assignment not found');
    }

    return course;
  }

  async delete(classId: string, assignmentId: string) {
    const classEntity = await this.classRepository.findOneOrFail({
      where: { id: classId },
      relations: ['courseClasses', 'courseClasses.course'],
    });
    classEntity.courseClasses = classEntity.courseClasses.filter(
      (courseClass) => courseClass.course.id !== assignmentId,
    );
    await this.classRepository.save(classEntity);
  }

  async getClassScores(id: string, query: PaginateQuery) {
    const scores = await this.ExerciseService.getUniqueScoresPage(query, {
      studentCourse: { course: { class: { id } } },
    });
    return scores;
  }

  async updateCourseAndLab(assignmentId: string, updateDto: UpdateClassAssignmentDto): Promise<Course> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Fetch the existing course and related course lab
      const course = await queryRunner.manager.findOne(Course, {
        where: { id: assignmentId },
        relations: ['courseLabs'],
      });

      if (!course) {
        throw new NotFoundException('Course not found');
      }

      const courseLab = course.courseLabs[0];

      // Update the Course fields only if they are provided in the updateDto
      if (updateDto.name) {
        course.name = updateDto.name;
      }
      if (updateDto.desc) {
        course.desc = updateDto.desc;
      }
      if (updateDto.startDate) {
        course.startDate = updateDto.startDate;
      }
      if (updateDto.endDate) {
        course.endDate = updateDto.endDate;
      }

      // Update experimentOptions if present in the updateDto
      if (updateDto.experimentOptions) {
        course.experimentOptions = {
          modes: updateDto.experimentOptions.modes || course.experimentOptions.modes,
          accessibility: updateDto.experimentOptions.accessibility || course.experimentOptions.accessibility,
          programming: updateDto.experimentOptions.programming || course.experimentOptions.programming,
          exercisePlayTimes: updateDto.experimentOptions.exercisePlayTimes ?? 3,
        };
      }

      // Update the CourseLab fields based on the payload
      if (updateDto.timeRef) {
        courseLab.timeRef = updateDto.timeRef;
      }
      if (updateDto.startDate) {
        courseLab.startDate = updateDto.startDate;
      }
      if (updateDto.endDate) {
        courseLab.endDate = updateDto.endDate;
      }

      // Save the updated Course and CourseLab
      await queryRunner.manager.save(course);
      await queryRunner.manager.save(courseLab);

      await queryRunner.commitTransaction();

      return course;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw handleError(error);
    } finally {
      if (!queryRunner.isReleased) {
        await queryRunner.release();
      }
    }
  }
}
