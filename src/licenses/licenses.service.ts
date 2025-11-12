import { EmailService } from '@common/email.service';
import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthService } from 'src/auth/auth.service';
import { CoursesService } from 'src/courses/courses.service';
import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { CustomersService } from 'src/customers/customers.service';
import { CreateCustomerDto, CreateUserDto, CustomerType } from 'src/customers/dto/create-customer.dto';
import { UsersService } from 'src/users/users.service';
import { firestore } from '../firebase';
import { CreateLicenseDto } from './dto/create-license.dto';
import { APIOptions } from '@common/api.options';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { User } from 'src/database/entities/user.entity';
import { UserDto } from 'src/common/models/user.model';
import { Customer } from 'src/database/entities/customer.entity';
import { EmailException } from '../common/exceptions/email.exception';
import { Course, CourseStatus } from 'src/database/entities/course.entity';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { Lab } from 'src/database/entities/lab.entity';
import { CourseLab } from 'src/database/entities/courseLab.entity';
import { handleError } from 'src/database/db.errors';
import { v4 as uuid } from 'uuid';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindAllOptions, FindOneEntityOptions } from 'src/database/query-options';
const CUSTOMERS = 'customers';
@Injectable()
export class LicensesService {
  constructor(
    @InjectRepository(CourseLab)
    private courseLabRepository: Repository<CourseLab>,
    private customersService: CustomersService,
    private coursesService: CoursesService,
    private usersService: UsersService,
    private authService: AuthService,
    private emailService: EmailService,
    private dataSource: DataSource,
  ) {}

  async removeLicense(userId: string, licenseId: string) {
    try {
      const users = (await this.customersService.findOne(licenseId, { relations: ['users'] })).users;
      // Delete customer document
      await this.customersService.delete(licenseId);
      // Delete courses where user.customer.id matches licenseId
      const usersIds = users.map((u) => {
        this.usersService.delete(u.id);
        return u.id;
      });
      const course = await this.coursesService.findOneBy({ where: { createdBy: In(usersIds) } });
      console.log(usersIds);
      await this.coursesService.delete(course.id);
      return {
        message: 'removing customer, associated courses, and users is Done',
      };
    } catch (error) {
      throw new Error('Error removing customer, associated courses, and users: ' + error);
    }
  }

  async findAllLicense(userId: string, options?: FindAllOptions<Customer>): Promise<Customer[]> {
    try {
      // Get all customers
      const filteredCustomers = await this.customersService.findAllEntities({
        ...options,
        where: { createdBy: userId },
      });
      // Return the filtered customers
      return filteredCustomers;
    } catch (error) {
      throw error;
    }
  }

  async findOneLicense(userId: string, licenseId: string, options?: FindOneEntityOptions<Customer>): Promise<Customer> {
    try {
      // Find the customer by licenseId
      const customer = await this.customersService.findOne(licenseId, options);
      // Check if the customer exists and if its user ID matches the userId
      if (!customer || !customer.createdBy || customer.createdBy !== userId) {
        throw new NotFoundException('Customer not found or access denied');
      }
      return customer;
    } catch (error) {
      throw error;
    }
  }

  update(licenseId: string, dto: UpdateLicenseDto, options?: APIOptions) {
    return this.customersService.updateCustomerOptions(licenseId, dto);
  }

  async createCustomerWithDefaults(user: UserDto, createLicenseDto: CreateLicenseDto) {
    let createdCustomer: Customer;
    let createdStudentUser: User;
    let createdTeacherUser: User;
    let createdCourse: Course;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.validateMaxLicensesPerUser(user);
      createdCustomer = await this.createCustomer(user.id, createLicenseDto, queryRunner);
      createdStudentUser = await this.createUserUnderCustomer(createdCustomer, user.id, Role.LEARNER, queryRunner);
      createdTeacherUser = await this.createUserUnderCustomer(createdCustomer, user.id, Role.INSTRUCTOR, queryRunner);
      createdCourse = await this.createCourse(
        createdTeacherUser?.id,
        createdStudentUser,
        createLicenseDto.experiments,
        queryRunner,
      );
      await queryRunner.commitTransaction();
      await this.sendEmail(createdCustomer.email, createdCourse, createdStudentUser);
      return { ...createLicenseDto, id: createdCustomer.id };
    } catch (error) {
      if (error instanceof EmailException) {
        // retry send email
        try {
          await this.sendEmail(createdCustomer.email, createdCourse, createdStudentUser);
        } catch (error) {
          throw error;
        }
      } else {
        await this.usersService.delete(createdStudentUser.id);
        await this.usersService.delete(createdTeacherUser.id);
        await queryRunner.rollbackTransaction();
      }
      handleError(error);
    } finally {
      await queryRunner.release();
    }
  }

  private async createCustomer(userId: string, dto: CreateLicenseDto, queryRunner: QueryRunner) {
    try {
      const defaultExperimentOptions = {
        modes: {
          accessibilityMode: {
            arduino: false,
            enabled: false,
          },
          excerciseMode: {
            arduino: false,
            enabled: true,
          },
          testMode: {
            arduino: false,
            enabled: false,
          },
          viewOnlyMode: {
            arduino: false,
            enabled: false,
          },
          virtualMode: {
            arduino: false,
            enabled: true,
          },
        },
        impersonate: false,
        accessibility: {
          tobii: {
            enabled: true,
          },
          enabled: true,
          voiceCommand: {
            enabled: true,
          },
        },
        programming: {
          enabled: true,
        },
      };
      const Labs = await queryRunner.manager.find(Lab, { where: { id: In(dto.experiments) } });
      // check for existing labs
      if (Labs.length !== dto.experiments.length) {
        throw new NotFoundException('One Experiment or More Not Found');
      }
      const uid = uuid();
      // save the customer with Labs using  queryRunner to manage the transaction
      const createdCustomer = queryRunner.manager.create(Customer, {
        ...dto,
        id: uid,
        vCode: '', // Assuming you have a default vCode
        experimentOptions: defaultExperimentOptions,
        maxConcurrentUsers: 99,
        maxUsers: 2,
        maxConcurrentSessionsPerUser: 99,
        allowConcurrentLogin: true, // Assuming you have default allowConcurrentLogin
        createdBy: userId,
        expireAt: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000), //Create the expireAt timestamp after one month
        labs: Labs,
        type: CustomerType.OTHER,
      });
      return await queryRunner.manager.save(Customer, createdCustomer);
    } catch (error) {
      handleError(error);
    }
  }

  private async createUserUnderCustomer(customer: Customer, userId: string, role: Role, queryRunner: QueryRunner) {
    try {
      const name = customer.name;
      // Define default student email address
      const email = role === Role.LEARNER ? `student.${customer.id}@siminds.com` : `teacher.${customer.id}@siminds.com`;

      // Calculate the expiry date (current date + 1 month)
      const expireAt = new Date();
      if (role === Role.LEARNER) {
        expireAt.setMonth(expireAt.getMonth() + 1);
      } else {
        expireAt.setFullYear(expireAt.getFullYear() + 1);
      }
      // Create student user
      const createdStudentUser = queryRunner.manager.create(User, {
        firstName: role === Role.LEARNER ? 'Student' : 'Teacher',
        createdBy: userId,
        lastName: name,
        roles: role === Role.LEARNER ? [Role.LEARNER, Role.USER] : [Role.INSTRUCTOR, Role.USER], // Assuming default roles
        showPrivacyApproval: false, // Assuming default value
        emailVerified: true, // Assuming default value
        setNewPassword: false, // Assuming default value
        disabled: false, // Assuming default value
        email: email, // Assuming default email
        timestamp: new Date().toISOString(),
        type: role,
        password: '123456',
        title: 'Hero',
        forceChangePassword: false,
        expireAt: expireAt.getTime(),
        customer,
      });
      const record = await this.usersService.FireBaseAuthUser(createdStudentUser as any);
      return await queryRunner.manager.save(User, record);
    } catch (error) {
      handleError(error);
    }
  }

  private async createCourse(
    teacherUserId: string,
    studentUser: User,
    experimentsIds: string[],
    queryRunner: QueryRunner,
  ) {
    try {
      const experimentOptions = {
        modes: {
          accessibilityMode: {
            arduino: false,
            enabled: false,
          },
          excerciseMode: {
            arduino: false,
            enabled: true,
          },
          testMode: {
            arduino: false,
            enabled: false,
          },
          viewOnlyMode: {
            arduino: false,
            enabled: false,
          },
          virtualMode: {
            arduino: false,
            enabled: true,
          },
        },
        accessibility: {
          tobii: {
            enabled: true,
          },
          enabled: true,
          voiceCommand: {
            enabled: true,
          },
        },
        programming: {
          enabled: true,
          type: 'smcq',
        },
      };
      const uid = uuid();
      // Create the course
      const createdCourse = queryRunner.manager.create(Course, {
        id: uid,
        name: 'Example Course',
        courseType: 'course',
        status: CourseStatus.ONLINE,
        experimentOptions: experimentOptions,
        startDate: new Date(),
        endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000), // Example: 1 year from now
        badgePercent: 80,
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
        }, // Provide necessary weights
        scorePerTrail: {
          secondTrail: 70,
          thirdTrail: 40,
        }, // Provide necessary score per trail
        timeRef: {
          timeDisciplineDrops: { firstDrop: 3, secondDrop: 30, thirdDrop: 60 },
          timeManagementDrops: { firstDrop: 30, secondDrop: 60, thirdDrop: 80 },
        },
      });
      const savedCourse = await queryRunner.manager.save(createdCourse);

      // Create the StudentCourse record to link the student to the course
      const studentCourse = queryRunner.manager.create(StudentCourse, {
        id: uuid(),
        user: studentUser,
        createdBy: teacherUserId,
        course: savedCourse,
      });

      await queryRunner.manager.save(studentCourse);

      // Loop through the experiments array and add each experiment as a document in the labs subcollection
      for (const experimentId of experimentsIds) {
        // Add the experiment data to the labs subcollection
        const courseLab = queryRunner.manager.create(CourseLab, {
          id: uuid(),
          startDate: new Date(new Date().getTime()),
          endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
          createdBy: teacherUserId,
          course: savedCourse,
          lab: { id: experimentId }, //the experiments is an array of exprments Ids
        });
        await queryRunner.manager.save(courseLab);
      }
      return savedCourse;
    } catch (error) {
      handleError(error);
    }
  }

  async sendEmail(customerEmail: string, createdCourse: Course, createdStudentUser: User) {
    try {
      const courseLabs = await this.courseLabRepository.find({
        where: { course: { id: createdCourse.id } },
        relations: ['lab', 'course'],
      });
      // Use map to create a promise for each lab
      const linksPromises = courseLabs.map(async (doc) => {
        const expKey = doc.lab.id;
        const token = await this.generateTempToken(createdStudentUser, doc.course.id);
        const link = `${process.env.LMS_URL}?expkey=${expKey}&ttoken=${token}&courseId=${doc.course.id}`;
        return { expKey, expName: doc.lab.name, link }; // Ensure these match your template's placeholders
      });

      // Wait for all promises to resolve
      const links = await Promise.all(linksPromises);

      // Send the email with the provided email service
      await this.emailService.sendEmail({
        from: process.env.SMTP_DEMO_EMAIL, //operations@siminds.com
        to: customerEmail,
        subject: 'Your License Information',
        template: 'license-email-template', // Ensure this matches your email service's template reference
        context: {
          links, // The context now correctly maps to your template structure
        },
      });
    } catch (error) {
      console.error('Error sending email:', error);
      throw new EmailException('Error sending email');
    }
  }

  async extendExpireDate(licenseId: string) {
    return await this.customersService.update(licenseId, {
      expireAt: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000),
    });
  }

  // TODO MI to prevent replay
  private async generateTempToken(student: User, courseId: string) {
    const payload = {
      email: student.email,
      courseId,
      customerId: student.customer.id,
    };
    const token = await this.authService.generateTempToken(student.email, payload, {
      subject: student.id,
      audience: Role.LEARNER,
      expiresIn: '30d',
    });
    return token;
  }
  async validateMaxLicensesPerUser(user: UserDto) {
    if (!user.maxActiveLicenses) {
      return;
    }
    const customers = await this.customersService.findAllEntities({ where: { createdBy: user.id } });
    const filteredCustomers = customers.filter((customer) => customer.expireAt > new Date());
    if (filteredCustomers?.length >= user.maxActiveLicenses) {
      throw new UnprocessableEntityException('User has reached the maximum number of licenses');
    }
  }
}
