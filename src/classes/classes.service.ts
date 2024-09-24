import { BadRequestException, NotFoundException, Inject, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomersService } from 'src/customers/customers.service';
import { DBService } from 'src/database/db.service';
import { UsersService } from 'src/users/users.service';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { UserDto } from '../common/models/user.model';
import { Class } from '../database/entities/class.entity';
import { CreateClassDto } from './dto/create-class.dto';
import { v4 as uuid } from 'uuid';
import { User } from 'src/database/entities/user.entity';
import { Course, CourseStatus, CourseType } from 'src/database/entities/course.entity';
import { CoursesService } from 'src/courses/courses.service';
import { ClassesAssignmentsService } from './classesAssignments.service';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';
import { CourseLab, LabSubject } from 'src/database/entities/courseLab.entity';
import { async } from 'rxjs';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { UserClass } from 'src/database/entities/userClass.entity';
import { CourseClass } from 'src/database/entities/courseClass.entity';
import { Role } from 'src/auth/auth.model';

export const CLASSES_PAGINATION_CONFIG: QueryConfig<any> = {
  filterableColumns: {
    customer_id: [FilterOperator.EQ],
  },
  sortableColumns: ['createdAt'],
  maxLimit: 100,
  defaultLimit: 10,
  // defaultSortBy: [['createdAt', 'DESC']],
};
export class ClassesService extends DBService<Class, CreateClassDto> {
  constructor(
    @InjectRepository(Class)
    private classRepository: Repository<Class>,
    private customersService: CustomersService,
    private usersService: UsersService,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private readonly dataSource: DataSource,
    @Inject(CACHE_MANAGER) cacheManager: CacheStore,
  ) {
    super(classRepository, CLASSES_PAGINATION_CONFIG, cacheManager, 3600 * 5); //5 h caching
  }

  async createClass(data: CreateClassDto, user: UserDto) {
    const students = await this.usersService.findManyByIds(data.students);
    const customer = await this.customersService.findOne(user.customer.id);
    if (!customer || students?.length !== data.students?.length) {
      throw new NotFoundException(`One or more students not found or customer does not exist`);
    }
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      // Create the Class entity
      const newClass = queryRunner.manager.create(Class, {
        id: uuid(),
        name: data.name,
        description: data.description,
        term: data.term,
        code: data.code,
        year: data.year,
        createdBy: user.id,
        customer, // Direct relation assignment
      });
      const savedClass = await queryRunner.manager.save(newClass);
      // Create UserClass entries for each student
      const userClassEntries = students.map((student) => {
        return queryRunner.manager.create(UserClass, {
          id: uuid(),
          user: student,
          class: savedClass,
          createdBy: user.id,
        });
      });

      // Save UserClass entries
      const savedUserClassEntries = await queryRunner.manager.save(UserClass, userClassEntries);

      const notifications = []; // Array to hold notification objects

      // If there are assignments, create them
      if (data.assignments && data.assignments.length > 0) {
        for (const assignment of data.assignments) {
          const { experiment } = assignment;
          // Determine the course type based on experiment id
          // Determine the lab type based on lab id
          let labType: LabSubject;
          if (experiment.id.startsWith('ph_')) {
            labType = LabSubject.physics;
          } else if (experiment.id.startsWith('ch_')) {
            labType = LabSubject.chemistry;
          } else if (experiment.id.startsWith('bi_')) {
            labType = LabSubject.biology;
          }
          const createdCourse = queryRunner.manager.create(Course, {
            id: uuid(),
            class: newClass, // Assign the Class entity directly
            name: assignment.name,
            desc: assignment.desc,
            courseType: 'assignment',
            numberOfLabs: 1,
            status: CourseStatus.ONLINE,
            experimentOptions: {
              modes: experiment.modes,
              accessibility: experiment.accessibility,
              programming: experiment.programming,
            },
            startDate: experiment.startDate,
            endDate: experiment.endDate,
            badgePercent: 80,
            createdBy: user.id,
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
          });

          // Map each student to the corresponding UserClass entry
          const studentCourses = students.map((student) => {
            const userClass = savedUserClassEntries.find((uc) => uc.user.id === student.id);
            return queryRunner.manager.create(StudentCourse, {
              course: createdCourse,
              user: student,
              createdBy: user.id,
              userClass: userClass, // Associate the UserClass entry
            });
          });

          const courseLab = queryRunner.manager.create(CourseLab, {
            id: uuid(),
            subject: labType,
            name: experiment.name,
            startDate: experiment.startDate,
            endDate: experiment.endDate,
            createdBy: user.id,
            course: createdCourse,
            lab: { id: experiment.id },
            timeRef: experiment.timeRef,
            programmingType: null, // Add the programming type from DTO if needed
          });

          // Add notifications for each student
          students.forEach((student) => {
            const notification = queryRunner.manager.create(Notification, {
              id: uuid(),
              title: 'Class Assignment Enrollment Confirmation',
              content: `You have been enrolled in the assignment "${createdCourse.name}".`,
              url: `courses/${createdCourse.id}`,
              createdBy: user.id,
              type: NotificationType.CLASS_ASSIGNMENT,
              user: student,
            });
            notifications.push(notification);
          });

          await queryRunner.manager.save([newClass, createdCourse, courseLab, ...studentCourses]);
        }
      }
      // Save the notifications
      await queryRunner.manager.save(Notification, notifications);
      await queryRunner.commitTransaction();
      return savedClass;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async addClassUsers(classId: string, studentsIds: string[], user?: UserDto) {
    // Fetch the class entity
    const classEntity = await super.findOne(classId, { relations: ['customer'] });
    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${classId} not found`);
    }

    // Fetch the students by their IDs
    const students = await this.usersService.findManyByIds(studentsIds);
    if (students?.length !== studentsIds?.length) {
      throw new NotFoundException(`One or more students not found`);
    }

    // Create UserClass entries for each student to associate them with the class
    const userClassEntries = students.map((student) => {
      return this.classRepository.manager.create(UserClass, {
        id: uuid(),
        user: student,
        class: classEntity,
        createdBy: user?.id, // Optionally set the creator's ID if provided
      });
    });

    // Save the new UserClass records in bulk
    await this.classRepository.manager.save(UserClass, userClassEntries);

    return classEntity;
  }

  async removeClassUsers(classId: string, studentIds: string[], user?: UserDto) {
    // Fetch the class entity to ensure it exists
    const classEntity = await super.findOne(classId, { relations: ['customer'] });
    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${classId} not found`);
    }

    // Fetch the UserClass entries that need to be removed
    const userClassEntries = await this.classRepository.manager.find(UserClass, {
      where: {
        class: { id: classId },
        user: { id: In(studentIds) }, // Use In to find all user-class relations for these student IDs
      },
    });

    // Remove the found UserClass entries
    await this.classRepository.manager.remove(UserClass, userClassEntries);
  }

  async findUsersUnderClass(classId: string): Promise<User[]> {
    // Fetch the class entity to ensure it exists
    const classEntity = await super.findOne(classId);
    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${classId} not found`);
    }

    // Find all UserClass entries for the given class ID
    const userClassEntries = await this.classRepository.manager.find(UserClass, {
      where: { class: { id: classId } },
      relations: ['user'], // Load the related User entities
    });

    // Extract the users from the UserClass entries
    const users = userClassEntries.map((userClass) => userClass.user);

    return users;
  }

  async delete(classId: string) {
    const classEntity = await this.classRepository.findOne({
      where: { id: classId },
      relations: ['userClasses', 'courseClasses'], // Load courseClasses instead of courses
    });

    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${classId} not found`);
    }

    // Create and manage the query runner for transactional support
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Since the cascade delete is configured, simply removing the class should remove related CourseClass and StudentCourse records
      await queryRunner.manager.remove(Class, classEntity);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async addStudentToClasses(studentId: string, classIds: string[], user?: UserDto) {
    const student = await this.usersRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    const classes = await this.classRepository.find({
      where: { id: In(classIds) },
      relations: ['userClasses'], // Fetch userClasses, not students
    });
    if (classes.length !== classIds.length) {
      throw new NotFoundException('One or more classes not found');
    }

    // Check instructor's permissions if the user is an Instructor
    if (user?.roles.includes(Role.INSTRUCTOR)) {
      // Fetch classes that belong to the instructor
      const authorizedClasses = classes.filter((classEntity) => classEntity.createdBy === user.id);

      // If the number of authorized classes doesn't match, throw an exception
      if (authorizedClasses.length !== classIds.length) {
        throw new ForbiddenException('You do not have permission to add students to one or more of these classes.');
      }
    }

    // Prepare the insert data for the join table (userClasses)
    const studentClassesData = classes.map((classEntity) => ({
      user: student,
      class: classEntity,
      createdBy: user.id,
    }));

    // Use a bulk insert operation to add the student to the userClasses
    await this.classRepository
      .createQueryBuilder()
      .insert()
      .into(UserClass) // Insert into the join table (userClasses)
      .values(studentClassesData)
      .orIgnore() // Use this to avoid inserting duplicates
      .execute();
  }

  async removeStudentFromClasses(studentId: string, classIds: string[], user?: UserDto) {
    // Step 1: Fetch the student entity by ID
    const student = await this.usersRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // Step 2: Fetch the classes that match the given classIds
    const classes = await this.classRepository.find({
      where: { id: In(classIds) },
      relations: ['userClasses'], // Fetch the userClasses relation, not students
    });
    if (classes.length !== classIds.length) {
      throw new NotFoundException('One or more classes not found');
    }

    // Check instructor's permissions if the user is an Instructor
    if (user?.roles.includes(Role.INSTRUCTOR)) {
      // Fetch classes that belong to the instructor
      const authorizedClasses = classes.filter((classEntity) => classEntity.createdBy === user.id);

      // If the number of authorized classes doesn't match, throw an exception
      if (authorizedClasses.length !== classIds.length) {
        throw new ForbiddenException(
          'You do not have permission to remove students from one or more of these classes.',
        );
      }
    }

    // Step 3: Find the UserClass records that correspond to the student and these classes
    const userClassEntries = await this.classRepository.manager.find(UserClass, {
      where: {
        class: { id: In(classIds) }, // Filter by class IDs
        user: { id: studentId }, // Filter by student ID
      },
    });

    if (userClassEntries.length === 0) {
      throw new NotFoundException(`No enrollment found for student with ID ${studentId} in the specified classes`);
    }

    // Step 4: Perform a bulk delete from the UserClass join table
    await this.classRepository.manager.remove(UserClass, userClassEntries);
  }

  async findClassesByStudentId(studentId: string): Promise<Class[]> {
    // Ensure the student exists
    const student = await this.usersRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // Query to get classes that the student is part of via the UserClass relation
    const classes = await this.classRepository
      .createQueryBuilder('class')
      .innerJoin('class.userClasses', 'userClass') // Join on userClasses relation
      .innerJoin('userClass.user', 'user') // Join from userClass to user
      .where('user.id = :studentId', { studentId }) // Filter by studentId
      .getMany();

    return classes;
  }

  async addClassUsersComplete(classId: string, studentsIds: string[], user?: UserDto) {
    if (!studentsIds || studentsIds.length === 0) {
      throw new BadRequestException('No students provided');
    }

    // Fetch the class entity
    const classEntity = await super.findOne(classId, { relations: ['customer'] });
    if (!classEntity) {
      throw new NotFoundException(`Class with ID ${classId} not found`);
    }

    // Fetch the students by their IDs
    const students = await this.usersService.findManyByIds(studentsIds);
    if (students.length !== studentsIds.length) {
      throw new NotFoundException('Some students not found');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Step 1: Bulk create UserClass entries
      const userClassEntries = students.map((student) => ({
        id: uuid(),
        user: student,
        class: classEntity,
        createdBy: user?.id,
      }));

      // Save UserClass records in one batch
      await queryRunner.manager.createQueryBuilder().insert().into(UserClass).values(userClassEntries).execute();

      // Step 2: Fetch courses directly linked to the class and course_class records
      const [directCourses, courseClassRecords] = await Promise.all([
        this.classRepository.manager.find(Course, {
          where: { class: { id: classId } },
        }),
        this.classRepository.manager.find(CourseClass, {
          where: { class: { id: classId } },
          relations: ['course', 'class'],
        }),
      ]);

      // Step 3: Create a map of userClass entries for efficient lookup
      const userClassMap = userClassEntries.reduce((map, entry) => {
        map[entry.user.id] = entry;
        return map;
      }, {});

      // Step 4: Prepare StudentCourse entries for both direct courses and course_class records
      const studentCourseEntries = [];
      const notifications = []; // To store all notifications to be inserted later

      directCourses.forEach((course) => {
        students.forEach((student) => {
          const studentCourseEntry = {
            course,
            user: student,
            createdBy: user?.id,
            userClass: userClassMap[student.id],
            courseClass: null, // No course_class_id for directly linked courses
          };

          studentCourseEntries.push(studentCourseEntry);

          // Assignment Enrollment Notification
          const assignmentNotification = queryRunner.manager.create(Notification, {
            id: uuid(),
            title: 'Class Assignment Enrollment Confirmation',
            content: `You have been enrolled in the assignment "${course.name}".`,
            url: `courses/${course.id}`,
            createdBy: user?.id,
            type: NotificationType.CLASS_ASSIGNMENT,
            user: student,
          });
          notifications.push(assignmentNotification);
        });
      });

      courseClassRecords.forEach((courseClass) => {
        students.forEach((student) => {
          const studentCourseEntry = {
            course: courseClass.course,
            user: student,
            createdBy: user?.id,
            userClass: userClassMap[student.id],
            courseClass, // Associate with the course_class entry
          };

          studentCourseEntries.push(studentCourseEntry);

          // Course Enrollment Notification
          const courseNotification = {
            id: uuid(),
            createdBy: user?.id,
            user: student,
            title: 'Enrollment Confirmation',
            url: `courses/${courseClass.course.id}`,
            type: NotificationType.COURSE_ASSIGNMENT,
            content: `You have been enrolled in the course "${courseClass.course.name}".`,
          };
          notifications.push(courseNotification);
        });
      });

      // Step 5: Bulk insert StudentCourse records in one go
      if (studentCourseEntries.length > 0) {
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into(StudentCourse)
          .values(studentCourseEntries)
          .execute();
      }

      // Step 6: Bulk insert notifications in one go
      if (notifications.length > 0) {
        await queryRunner.manager.createQueryBuilder().insert().into(Notification).values(notifications).execute();
      }

      // Commit the transaction
      await queryRunner.commitTransaction();
      return classEntity;
    } catch (error) {
      // Rollback the transaction on error
      await queryRunner.rollbackTransaction();
      console.error('Error while enrolling students:', error);
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }

  async addStudentToClassesComplete(studentId: string, classIds: string[], user?: UserDto) {
    // Step 1: Fetch the student entity by ID
    const student = await this.usersRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // Step 2: Fetch the classes that match the given classIds
    const classes = await this.classRepository.find({
      where: { id: In(classIds) },
      relations: ['userClasses'], // Fetch the userClasses relation
    });

    if (classes.length !== classIds.length) {
      throw new NotFoundException('One or more classes not found');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Step 3: Bulk create UserClass entries
      const userClassEntries = classes.map((classEntity) => ({
        id: uuid(),
        user: student,
        class: classEntity,
        createdBy: user?.id || classEntity.createdBy,
      }));

      // Save UserClass records in one batch
      await queryRunner.manager.createQueryBuilder().insert().into(UserClass).values(userClassEntries).execute();

      // Step 4: Fetch all courses directly linked to the classes and course_class records
      const [directCourses, courseClassRecords] = await Promise.all([
        this.classRepository.manager.find(Course, {
          where: { class: { id: In(classIds) } }, // Fetch direct courses linked to the classes
          relations: ['class'], // Ensure the 'class' relation is loaded in the Course entity
        }),
        this.classRepository.manager.find(CourseClass, {
          where: { class: { id: In(classIds) } }, // Fetch courseClass records
          relations: ['course', 'class'],
        }),
      ]);

      // Step 5: Create a map of userClass entries for efficient lookup
      const userClassMap = userClassEntries.reduce((map, entry) => {
        map[entry.class.id] = entry;
        return map;
      }, {});

      // Step 6: Prepare StudentCourse entries for both direct courses and course_class records
      const studentCourseEntries = [];
      const notifications = []; // To store all notifications to be inserted later

      directCourses.forEach((course) => {
        // Ensure that the course has the class relation loaded
        if (!course.class) {
          throw new Error(`Course ${course.id} does not have a class associated with it`);
        }

        const studentCourseEntry = {
          course,
          user: student,
          createdBy: user?.id || course.createdBy,
          userClass: userClassMap[course.class.id], // Ensure course.class.id is available
          courseClass: null, // No course_class_id for directly linked courses
        };

        studentCourseEntries.push(studentCourseEntry);

        // Create Assignment Enrollment Notification for each course
        const assignmentNotification = queryRunner.manager.create(Notification, {
          id: uuid(),
          title: 'Class Assignment Enrollment Confirmation',
          content: `You have been enrolled in the assignment "${course.name}".`,
          url: `courses/${course.id}`,
          createdBy: user?.id || course.createdBy,
          type: NotificationType.CLASS_ASSIGNMENT,
          user: student,
        });
        notifications.push(assignmentNotification);
      });

      courseClassRecords.forEach((courseClass) => {
        // Ensure that the courseClass has the class relation loaded
        if (!courseClass.class || !courseClass.course) {
          throw new Error('CourseClass or related Course entity not found');
        }

        const studentCourseEntry = {
          course: courseClass.course,
          user: student,
          createdBy: user?.id || courseClass.createdBy,
          userClass: userClassMap[courseClass.class.id], // Ensure courseClass.class.id is available
          courseClass, // Associate with the course_class entry
        };

        studentCourseEntries.push(studentCourseEntry);

        // Create Course Enrollment Notification
        const courseNotification = {
          id: uuid(),
          createdBy: user?.id || courseClass.createdBy,
          user: student,
          title: 'Enrollment Confirmation',
          url: `courses/${courseClass.course.id}`,
          type: NotificationType.COURSE_ASSIGNMENT,
          content: `You have been enrolled in the course "${courseClass.course.name}".`,
        };
        notifications.push(courseNotification);
      });

      // Step 7: Bulk insert StudentCourse records
      if (studentCourseEntries.length > 0) {
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into(StudentCourse)
          .values(studentCourseEntries)
          .execute();
      }

      // Step 8: Bulk insert notifications
      if (notifications.length > 0) {
        await queryRunner.manager.createQueryBuilder().insert().into(Notification).values(notifications).execute();
      }

      // Step 9: Commit the transaction
      await queryRunner.commitTransaction();

      return;
    } catch (error) {
      // Rollback the transaction in case of an error
      await queryRunner.rollbackTransaction();
      console.error('Error while enrolling student to classes:', error);
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }
}
