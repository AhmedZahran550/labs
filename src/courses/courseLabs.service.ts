import { DBService, defaultQueryConfig } from 'src/database/db.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CourseLab } from 'src/database/entities/courseLab.entity';
import { CourseLabDto, UpdateCourseLabDto } from './dto/create-CourseLab.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, FindOneOptions, Repository } from 'typeorm';
import { CoursesService } from './courses.service';
import { handleError } from 'src/database/db.errors';
import { ExperimentService } from 'src/experiments/experiments.service';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';
import { Course } from 'src/database/entities/course.entity';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { Lab } from 'src/database/entities/lab.entity';
import { v4 as uuid } from 'uuid';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';

const config: QueryConfig<any> = {
  relations: ['lab'],
  ...defaultQueryConfig,
  filterableColumns: {
    ...defaultQueryConfig.filterableColumns,
  },
};
@Injectable()
export class CoursesLabsService extends DBService<CourseLab, CourseLabDto, UpdateCourseLabDto> {
  constructor(
    @InjectRepository(CourseLab)
    private courseLabsRepository: Repository<CourseLab>,
    private courseService: CoursesService,
    @InjectRepository(Lab)
    private labRepository: Repository<Lab>, // Inject the Lab repository to access labs
    private labService: ExperimentService,
    @InjectRepository(StudentCourse)
    private studentCourseRepository: Repository<StudentCourse>,
  ) {
    super(courseLabsRepository, config);
  }

  async createCourseLab(courseId: string, data: CourseLabDto) {
    const queryRunner = this.courseLabsRepository.manager.connection.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const course = await this.courseService.findOne(courseId);
      const lab = await this.labService.findOne(data.labId);
      //delete id from request body as it's uuid
      const { id, ...dataWithoutId } = data;

      await queryRunner.manager.save(CourseLab, { ...dataWithoutId, course, lab } as any);

      // Update the numberOfLabs
      course.numberOfLabs += 1;
      await queryRunner.manager.save(Course, course);

      // Fetch all students enrolled in this course
      const studentCourses = await this.studentCourseRepository.find({
        where: { course: { id: courseId } },
        relations: ['user'],
      });

      // Prepare notifications for bulk insert
      const notifications = studentCourses.map((studentCourse) => ({
        id: uuid(),
        createdBy: course.createdBy,
        user: studentCourse.user,
        title: 'New Lab Added to Your Course',
        url: `courses/${courseId}`,
        type: NotificationType.COURSE_UPDATE,
        content: `A new lab titled "${lab.name}" has been added to your course "${course.name}".`,
      }));

      // Bulk insert notifications to reduce the number of database calls
      await queryRunner.manager.save(Notification, notifications);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleError(error);
    } finally {
      await queryRunner.release();
    }
  }

  async UpdateCourseLab(courseId: string, labId: string, data: UpdateCourseLabDto) {
    try {
      const entity = await super.findOneBy({ where: { course: { id: courseId }, lab: { id: labId }}});
      if (!entity) throw new NotFoundException();
      const mergeEntity = this.repository.merge(entity, data as any as DeepPartial<CourseLab>);
      return await this.courseLabsRepository.save(mergeEntity);
    } catch (error) {
      handleError(error);
    }
  }

  async deleteCourseLab(labId: string, courseId: string): Promise<void> {
    const queryRunner = this.courseLabsRepository.manager.connection.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const entity = await super.findOneBy({ where: { course: { id: courseId }, lab: { id: labId } } });
      if (!entity) {
        throw new NotFoundException();
      }

      await queryRunner.manager.delete(CourseLab, entity.id);

      // Get the lab entity itself
      const lab = await this.labService.findOne(labId);
      const course = await this.courseService.findOne(courseId);

      // Update the numberOfLabs
      await queryRunner.manager.decrement(Course, { id: courseId }, 'numberOfLabs', 1);

      // Fetch all students enrolled in this course
      const studentCourses = await this.studentCourseRepository.find({
        where: { course: { id: courseId } },
        relations: ['user'],
      });

      // Prepare notifications for bulk insert
      const notifications = studentCourses.map((studentCourse) => ({
        id: uuid(),
        createdBy: entity.createdBy,
        user: studentCourse.user,
        title: 'Lab Removed from Your Course',
        type: NotificationType.COURSE_UPDATE,
        url: `courses/${courseId}`,
        content: `The lab titled "${lab.name}" has been removed from your course "${course.name}".`,
      }));

      // Bulk insert notifications to reduce the number of database calls
      await queryRunner.manager.save(Notification, notifications);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleError(error);
    } finally {
      await queryRunner.release();
    }
  }

  async extendLabsEndDate(courseId: string, startDate?: Date, endDate?: Date) {
    // const labsRef = this.getLabsCollection(courseId);
    // const snapshot = await labsRef.get();
    // snapshot.docs.forEach(async (doc) => {
    //   const updateData: any = {};
    //   if (startDate) {
    //     updateData.startDate = startDate;
    //   }
    //   if (endDate) {
    //     updateData.endDate = endDate;
    //   }
    //   await doc.ref.update(updateData);
    // });
  }

  async addCustomerLabsToCourse(courseId: string, userId: string, customerId: string) {
    const queryRunner = this.courseLabsRepository.manager.connection.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Fetch labs associated with the customer using customerId
      const customerLabs = await this.labRepository
        .createQueryBuilder('lab')
        .innerJoin('lab.customers', 'customer', 'customer.id = :customerId', { customerId })
        .getMany();

      // Fetch the course
      const course = await this.courseService.findOne(courseId);

      // Add each customer lab as a CourseLab
      for (const lab of customerLabs) {
        const courseLab = queryRunner.manager.create(CourseLab, {
          startDate: new Date(),
          endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
          createdBy: userId,
          course,
          lab,
        });

        await queryRunner.manager.save(courseLab);
      }

      // Update the numberOfLabs in the course
      course.numberOfLabs += customerLabs.length;

      await queryRunner.manager.save(course);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleError(error);
    } finally {
      await queryRunner.release();
    }
  }
}
