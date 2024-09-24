import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Course } from 'src/database/entities/course.entity';
import { User } from 'src/database/entities/user.entity';
import { QueryOptions } from '../database/query-options';
import { UsersService } from 'src/users/users.service';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { v4 as uuid } from 'uuid';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { Exercise } from 'src/database/entities/exercise.entity';

@Injectable()
export class StudentCoursesService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly usersService: UsersService,
    @InjectRepository(StudentCourse)
    private readonly studentCourseRepository: Repository<StudentCourse>,
    @InjectRepository(Exercise)
    private readonly exerciseRepository: Repository<Exercise>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(query: QueryOptions<StudentCourse>): Promise<any[]> {
    const studentId = query.filter.userId;

    // Fetch student courses along with their related course information
    const studentCourses = await this.studentCourseRepository.find({
      where: {
        user: { id: studentId } as any,
        course: { status: 'online' } as any,
      },
      relations: ['course'],
    });

    // Extract all course creator IDs
    const creatorIds = studentCourses.map((sc) => sc.course.createdBy);

    // Fetch all creators in one query
    const creators = await this.usersRepository.findBy({
      id: In(creatorIds),
    });

    // Create a map for easy lookup of creators
    const creatorsMap = new Map(creators.map((creator) => [creator.id, creator]));

    // Use a single query to get exercise counts
    const studentCourseIds = studentCourses.map((sc) => sc.id);
    const exerciseCounts = await this.exerciseRepository
      .createQueryBuilder('exercise')
      .select('exercise.studentCourse_id', 'studentCourseId')
      .addSelect('COUNT(DISTINCT exercise.courseLab_id)', 'completedExercisesCount')
      .where('exercise.studentCourse_id IN (:...studentCourseIds)', { studentCourseIds })
      .andWhere('exercise.closeMode = :closeMode', { closeMode: 'finish' })
      .groupBy('exercise.studentCourse_id')
      .getRawMany();

    // Create a map for easy lookup of exercise counts
    const exerciseCountsMap = new Map(
      exerciseCounts.map((ec) => [ec.studentCourseId, Number(ec.completedExercisesCount)]),
    );

    // Map the courses with creator information and progress calculation
    const coursesWithCreator = studentCourses.map((sc) => {
      const course = sc.course;
      const creator = creatorsMap.get(course.createdBy);

      const completedExercisesCount = exerciseCountsMap.get(sc.id) || 0;

      // Calculate progress percentage
      const progressPercentage = (completedExercisesCount / course.numberOfLabs) * 100;

      return {
        ...course,
        progressPercentage,
        creatorFirstName: creator?.firstName || 'Unknown',
        creatorLastName: creator?.lastName || 'Unknown',
      };
    });

    return coursesWithCreator;
  }

  async findOne(studentId: string, courseId: string): Promise<any> {
    // Fetch the student course along with the related course information
    const studentCourse = await this.studentCourseRepository.findOne({
      where: {
        user: { id: studentId } as any,
        course: { id: courseId, status: 'online' } as any,
      },
      relations: ['course'],
    });

    const course = studentCourse.course;

    // Fetch the creator's information
    const creator = await this.usersRepository.findOne({
      where: { id: course.createdBy },
    });

    // Use a subquery to calculate the number of completed exercises
    const completedExercisesCount = await this.exerciseRepository
      .createQueryBuilder('exercise')
      .select('COUNT(DISTINCT exercise.courseLab_id)', 'count')
      .where('exercise.studentCourse_id = :studentCourseId', { studentCourseId: studentCourse.id })
      .andWhere('exercise.closeMode = :closeMode', { closeMode: 'finish' })
      .getRawOne();

    // Calculate progress percentage
    const progressPercentage = (Number(completedExercisesCount.count) / course.numberOfLabs) * 100;

    return {
      ...course,
      progressPercentage,
      creatorFirstName: creator?.firstName || 'Unknown',
      creatorLastName: creator?.lastName || 'Unknown',
    };
  }

  async enrollUserInCourses(userId: string, courseIds: string[]) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Fetch the user with their enrolled courses
      const user = await queryRunner.manager.findOne(User, { where: { id: userId } });

      // Fetch the courses by their IDs
      const courses = await queryRunner.manager.find(Course, {
        where: { id: In(courseIds) },
      });

      // Prepare the bulk insert data for StudentCourse and notifications
      const studentCoursesData = courses.map((course) => ({
        createdBy: course.createdBy,
        user,
        course: { id: course.id },
      }));

      const notifications = courses.map((course) => ({
        id: uuid(),
        title: 'Enrollment Confirmation',
        content: `You have been enrolled in the course "${course.name}".`,
        url: `courses/${course.id}`,
        createdBy: course.createdBy,
        user,
        type: NotificationType.COURSE_ASSIGNMENT,
      }));

      // Perform the bulk insert operation for StudentCourse
      await queryRunner.manager.createQueryBuilder().insert().into(StudentCourse).values(studentCoursesData).execute();

      // Save the notifications
      await queryRunner.manager.createQueryBuilder().insert().into(Notification).values(notifications).execute();

      // Commit the transaction
      await queryRunner.commitTransaction();
    } catch (error) {
      // Rollback the transaction in case of an error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }

  async removeUserFromCourses(userId: string, courseIds: string[]): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Find the student course links to be removed
      const studentCourses = await queryRunner.manager.find(StudentCourse, {
        where: {
          user: { id: userId },
          course: { id: In(courseIds) },
        },
        relations: ['course'], // Ensure the related courses are also fetched
      });

      // Remove the student course links
      await queryRunner.manager.remove(StudentCourse, studentCourses);

      // Create notifications for each course the user is removed from
      const notifications = studentCourses.map((studentCourse) => ({
        id: uuid(),
        title: 'Course Removal Notification',
        content: `You have been removed from the course "${studentCourse.course.name}".`,
        url: `courses/`,
        createdBy: studentCourse.course.createdBy,
        type: NotificationType.COURSE_ASSIGNMENT,
        user: { id: userId }, // Assuming you have a user relation in Notification entity
      }));

      // Save the notifications
      await queryRunner.manager.createQueryBuilder().insert().into(Notification).values(notifications).execute();

      // Commit the transaction
      await queryRunner.commitTransaction();
    } catch (error) {
      // Rollback the transaction in case of an error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }
}
