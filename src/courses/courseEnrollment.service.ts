import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, QueryBuilder, DataSource } from 'typeorm';
import { Course } from 'src/database/entities/course.entity';
import { User } from 'src/database/entities/user.entity';
import { UsersService } from 'src/users/users.service';
import { CoursesService } from 'src/courses/courses.service';
import { UserDto } from '../common/models/user.model';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { v4 as uuid } from 'uuid';

@Injectable()
export class CourseEnrollmentService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private coursesService: CoursesService,
    @InjectRepository(StudentCourse)
    private readonly studentCourseRepository: Repository<StudentCourse>,
    private readonly dataSource: DataSource,
  ) {}

  async enrollUsers(courseId: string, userIds: string[]) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Fetch the course
      const course = await this.coursesService.findOne(courseId, { relations: ['users'] });

      // Fetch the users by their IDs
      const users = await this.usersRepository.find({ where: { id: In(userIds) } });
      if (users.length !== userIds.length) {
        throw new Error('Some users not found');
      }

      // Prepare the bulk insert data
      const studentCoursesData = users.map((user) => ({
        id: uuid(), // Assign a unique ID to each student-course relationship
        createdBy: course.createdBy,
        user: { id: user.id }, // Map the user ID correctly
        course: { id: courseId }, // Map the course ID correctly
      }));

      // Perform the bulk insert operation
      await queryRunner.manager.createQueryBuilder().insert().into(StudentCourse).values(studentCoursesData).execute();

      // Create and save notifications for each enrolled student
      const notifications = users.map((user) => ({
        id: uuid(),
        createdBy: course.createdBy,
        user, // The student user who was enrolled
        type: NotificationType.COURSE_ASSIGNMENT,
        title: 'Enrollment Confirmation',
        content: `You have been enrolled in the course "${course.name}".`,
        url: `courses/${courseId}`,
      }));

      await queryRunner.manager.save(Notification, notifications);

      // Commit the transaction
      await queryRunner.commitTransaction();
    } catch (error) {
      // Rollback the transaction in case of error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }

  async removeUsers(courseId: string, userIds: string[], owner: UserDto): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const course = await this.coursesService.findOne(courseId, {
        where: {
          createdBy: owner.id,
        },
      });

      if (!course) {
        throw new NotFoundException(`Course with ID ${courseId} not found`);
      }

      const users = await this.usersRepository.find({
        where: {
          id: In(userIds),
          customer: {
            id: owner.customer.id,
          },
        },
      });

      // Delete the student-course relationships
      await queryRunner.manager.delete(StudentCourse, {
        course: { id: courseId },
        user: { id: In(userIds) },
      });

      // Create and save notifications for each removed student
      const notifications = users.map((user) => ({
        id: uuid(),
        createdBy: owner.id,
        user, // The student user who was removed
        title: 'Course Removal Notification',
        type: NotificationType.COURSE_ASSIGNMENT,
        content: `You have been removed from the course "${course.name}".`,
        url: `courses/`,
      }));

      await queryRunner.manager.save(Notification, notifications);

      // Commit the transaction
      await queryRunner.commitTransaction();
    } catch (error) {
      // Rollback the transaction in case of error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }

  // New method to get all students in a course
  async getEnrolledUsers(courseId: string): Promise<User[]> {
    const course = await this.coursesService.findOne(courseId);
    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    const studentCourses = await this.studentCourseRepository.find({
      where: { course: { id: courseId } },
      relations: ['user'],
    });

    return studentCourses.map((studentCourse) => studentCourse.user);
  }
}
