import { EmailService } from '@common/email.service';
import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthService } from 'src/auth/auth.service';
import { User } from 'src/auth/entities/user.entity';
import { CoursesService } from 'src/courses/courses.service';
import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { CustomersService } from 'src/customers/customers.service';
import { CreateCustomerDto } from 'src/customers/dto/create-customer.dto';
import { Customer } from 'src/customers/entities/customer.entity';
import { UsersService } from 'src/users/users.service';
import { firestore } from '../firebase';
import { CreateLicenseDto, LicenseExperiment } from './dto/create-license.dto';
import { APIOptions } from '@common/api.options';
import { UpdateCustomerDto } from 'src/customers/dto/update-customer.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { EmailException } from '../common/exceptions/email.exception';
import e from 'express';

const CUSTOMERS = 'customers';
@Injectable()
export class LicensesService {
  constructor(
    private customersService: CustomersService,
    private coursesService: CoursesService,
    private usersService: UsersService,
    private authService: AuthService,
    private emailService: EmailService,
  ) {}

  async removeLicense(userId: string, licenseId: string) {
    try {
      // Delete customer document
      await this.customersService.remove(licenseId);

      // Delete courses where user.customer.id matches licenseId
      const courseQuerySnapshot = await firestore
        .collection('courses')
        .where('user.customer.id', '==', licenseId)
        .get();

      // Delete each course document
      const courseDeletionPromises = courseQuerySnapshot.docs.map((doc) => doc.ref.delete());
      await Promise.all(courseDeletionPromises);

      // Delete users where customer.id matches licenseId
      const userQuerySnapshot = await firestore.collection('users').where('customer.id', '==', licenseId).get();

      // Delete each user document
      const userDeletionPromises = userQuerySnapshot.docs.map((doc) => doc.ref.delete());
      await Promise.all(userDeletionPromises);
    } catch (error) {
      throw new Error('Error removing customer, associated courses, and users: ' + error);
    }
  }

  async findAllLicense(userId: string): Promise<Customer[]> {
    try {
      // Get all customers
      const filteredCustomers = await this.customersService.findAll({
        filters: [{ field: 'user.id', value: userId }],
      });
      // Return the filtered customers
      return filteredCustomers;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOneLicense(userId: string, licenseId: string): Promise<Customer> {
    try {
      // Find the user by userId
      const user = await this.usersService.findOne(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Find the customer by licenseId
      const customer = await this.customersService.findOne(licenseId);

      // Check if the customer exists and if its user ID matches the userId
      if (!customer || !customer.user || customer.user.id !== userId) {
        throw new NotFoundException('Customer not found or access denied');
      }

      return customer;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  update(licenseId: string, dto: UpdateLicenseDto, options?: APIOptions) {
    return this.customersService.update(licenseId, dto, options);
  }

  async createCustomerWithDefaults(user: User, createLicenseDto: CreateLicenseDto) {
    let createdCustomer: CreateCustomerDto;
    let createdStudentUser: User;
    let createdTeacherUser: User;
    let createdCourse: CreateCourseDto;
    try {
      await this.validateMaxLicensesPerUser(user);
      createdCustomer = await this.createCustomer(user.id, createLicenseDto);
      createdStudentUser = await this.createStudentUnderCustomer(createdCustomer);
      createdTeacherUser = await this.createTeacherUnderCustomer(createdCustomer);
      createdCourse = await this.createCourse(createdTeacherUser?.id, createdStudentUser, createLicenseDto.experiments);
      await this.sendEmail(createdCustomer.email, createdCourse, createdStudentUser);
      return { ...createLicenseDto };
    } catch (error) {
      if (error instanceof EmailException) {
        // retry send email
        try {
          await this.sendEmail(createdCustomer.email, createdCourse, createdStudentUser);
        } catch (error) {
          console.error(error);
        }
      } else {
        await this.createRollback({ createdCustomer, createdStudentUser, createdTeacherUser, createdCourse });
      }
      console.error(error);
      throw error;
    }
  }
  async createRollback(licenseData: {
    createdCustomer: CreateCustomerDto;
    createdStudentUser: User;
    createdTeacherUser: User;
    createdCourse: CreateCourseDto;
  }) {
    const promises = [];
    // rollback the created customer
    if (licenseData?.createdCustomer?.id) {
      console.log('rollback the created customer', licenseData.createdCustomer.id);
      await this.customersService.remove(licenseData.createdCustomer.id);
    }
    // rollback the created student user
    if (licenseData?.createdStudentUser?.id) {
      console.log('rollback the created student user', licenseData.createdStudentUser.id);
      await this.usersService.remove(licenseData.createdStudentUser.id);
    }
    // rollback the created teacher user
    if (licenseData?.createdTeacherUser?.id) {
      console.log('rollback the created teacher user', licenseData.createdTeacherUser.id);
      await this.usersService.remove(licenseData.createdTeacherUser.id);
    }
    // rollback the created course
    if (licenseData?.createdCourse?.id) {
      console.log('rollback the created course', licenseData.createdCourse.id);
      await this.coursesService.remove(licenseData.createdCourse.id)
    }
  }

  private async createCustomer(userId: string, dto: CreateLicenseDto) {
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

      // Prepare the experiments for the customer subcollection
      const labs = dto?.experiments?.map((experiment) => ({ name: experiment }));

      // Call the create method from the CustomersService directly
      const createdCustomer = await this.customersService.create({
        ...dto,
        vCode: '', // Assuming you have a default vCode
        experiment: {}, // Assuming you have a default experiment
        experimentOptions: defaultExperimentOptions,
        usersIds: [], // Assuming you have default usersIds
        maxConcurrentUsers: 99,
        maxUsers: 2,
        maxConcurrentSessionsPerUser: 99,
        allowConcurrentLogin: true, // Assuming you have default allowConcurrentLogin
        user: { id: userId },
        type: 'demo'
      });

      //Create the customerOptions
      const createdCustomerRef = firestore.collection(`customers`);
      await createdCustomerRef.doc(createdCustomer.id).update({
        customerOptions: {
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
          },
        },
      });

      //Create the expireAt timestamp after one month
      await createdCustomerRef
        .doc(createdCustomer.id)
        .update({ expireAt: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000) });

      // Obtain a reference to the "labs" subcollection
      const labsCollection = firestore.collection(`customers/${createdCustomer.id}/labs`);

      // Create documents in the "labs" subcollection for each experiment
      await Promise.all(
        dto.experiments.map(async (experiment) => {
          await labsCollection.doc(experiment.id).set({ ...experiment });
        }),
      );

      return createdCustomer;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  private async createStudentUnderCustomer(customer: CreateCustomerDto): Promise<User> {
    try {
      const name = customer.name;

      // Define default student email address
      const emailStudentAdd = `student.${customer.id}@siminds.com`;

      // Calculate the expiry date (current date + 1 month)
      const expireAt = new Date();
      expireAt.setMonth(expireAt.getMonth() + 1);

      // Create student user data
      const studentUserData = {
        firstName: 'Student',
        lastName: name,
        roles: [Role.LEARNER], // Assuming default roles
        policies: [], // Assuming default policies
        showPrivacyApproval: false, // Assuming default value
        emailVerified: true, // Assuming default value
        setNewPassword: false, // Assuming default value
        disabled: false, // Assuming default value
        email: emailStudentAdd, // Assuming default email
        customer: { id: customer.id }, // Use the ID of the created customer
        timestamp: new Date().toISOString(),
        id: null,
        password: '123456',
        title: 'Hero',
        forceChangePassword: false,
        expireAt: expireAt.getTime(),
      };

      // Create student user
      const createdStudentUser = await this.usersService.create(studentUserData as User);

      return createdStudentUser;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  private async createTeacherUnderCustomer(customer: CreateCustomerDto): Promise<User> {
    try {
      const name = customer.name;

      // Define default teacher email address
      const emailTeacherAdd = `teacher.${customer.id}@siminds.com`;

      // Calculate the expiry date (current date + 1 year)
      const expireAt = new Date();
      expireAt.setFullYear(expireAt.getFullYear() + 1);

      // Create teacher user data
      const teacherUserData = {
        firstName: 'Teacher',
        lastName: name,
        roles: [Role.INSTRUCTOR], // Assuming default roles
        policies: [], // Assuming default policies
        showPrivacyApproval: false, // Assuming default value
        emailVerified: true, // Assuming default value
        setNewPassword: false, // Assuming default value
        disabled: false, // Assuming default value
        email: emailTeacherAdd, // Assuming default email
        customer: { id: customer.id }, // Use the ID of the created customer
        timestamp: new Date().toISOString(),
        id: null,
        password: '123456',
        title: 'Hero',
        forceChangePassword: false,
        expireAt: expireAt.getTime(),
      };

      // Create teacher user
      const createdTeacherUser = await this.usersService.create(teacherUserData as User);
      console.log(createdTeacherUser);

      return createdTeacherUser;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  private async createCourse(
    teacherUserId: string,
    studentUser: User,
    experiments: LicenseExperiment[],
  ): Promise<CreateCourseDto> {
    try {
      // Define course data
      const createCourseDto: CreateCourseDto = {
        name: 'Example Course',
        //startDate & endDate Should Be TimeStamp
        startDate: new Date(),
        endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000), // Example: 1 year from now
        badgePercent: 80,
        user: {
          id: teacherUserId, // Assign the teacher user ID
        },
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
        // Provide necessary time reference,
        id: '',
        experiments: [],
      };

      // Create the course
      const createdCourse = await this.coursesService.create(createCourseDto);
      //Transform start and end dates to timestamp
      const createdCourseRef = firestore.collection(`courses`);
      await createdCourseRef.doc(createdCourse.id).update({
        startDate: new Date(new Date().getTime()),
        endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
      });
      await createdCourseRef.doc(createdCourse.id).update({
        experimentOptions: {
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
        },
      });
      await createdCourseRef.doc(createdCourse.id).update({ id: createdCourse.id });
      await createdCourseRef
        .doc(createdCourse.id)
        .update({ user: { id: teacherUserId, customer: { id: studentUser.customer.id } } });
      // Access the course's users subcollection
      const usersCollectionRef = firestore.collection(`courses/${createdCourse.id}/users`);
      // Add the student user data to the users subcollection
      await usersCollectionRef.doc(studentUser.id).set({
        email: studentUser.email,
        firstName: studentUser.firstName,
        lastName: studentUser.lastName,
      });
      // Access the course's labs subcollection
      const labsCollectionRef = firestore.collection(`courses/${createdCourse.id}/labs`);
      // Loop through the experiments array and add each experiment as a document in the labs subcollection
      for (const experiment of experiments) {
        const experimentId = experiment.id; // Assuming experiment.id is the ID of the experiment
        // Add the experiment data to the labs subcollection
        await labsCollectionRef.doc(experimentId).set({ ...experiment });
        await labsCollectionRef.doc(experimentId).update({ user: { id: teacherUserId } });
        await labsCollectionRef.doc(experimentId).update({
          startDate: new Date(new Date().getTime()),
          endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
        });
      }
      // Access the student's courses subcollection
      const userCoursesCollectionRef = firestore.collection(`users/${studentUser.id}/courses`);
      // Add the course data to the courses subcollection for the student
      await userCoursesCollectionRef.doc(createdCourse.id).set(createCourseDto);
      await userCoursesCollectionRef
        .doc(createdCourse.id)
        .update({ user: { id: teacherUserId, customer: { id: studentUser.customer.id } } });
      await userCoursesCollectionRef.doc(createdCourse.id).update({ id: createdCourse.id });
      await userCoursesCollectionRef.doc(createdCourse.id).update({
        experimentOptions: {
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
        },
      });
      await userCoursesCollectionRef.doc(createdCourse.id).update({
        startDate: new Date(new Date().getTime()),
        endDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
      });
      return createdCourse;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async sendEmail(customerEmail: string, createdCourse: CreateCourseDto, createdStudentUser: User) {
    try {
      // Find the course ID from the user's courses
      const userRef = firestore.collection('users').doc(createdStudentUser.id);
      const coursesSnapshot = await userRef.collection('courses').get();
      let courseId = null;

      coursesSnapshot.forEach((doc) => {
        courseId = doc.id;
      });

      if (!courseId) {
        throw new Error('Course not found for the user');
      }

      const courseRef = firestore.collection('courses').doc(courseId);
      const labsSnapshot = await courseRef.collection('labs').get();

      // Use map to create a promise for each lab
      const linksPromises = labsSnapshot.docs.map(async (doc) => {
        const expKey = doc.id;
        const token = await this.generateTempToken(createdStudentUser, courseId);
        const link = `${process.env.LMS_URL}?expkey=${expKey}&ttoken=${token}&courseId=${courseId}`;
        return { expKey, expName: doc.data().name, link }; // Ensure these match your template's placeholders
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

      console.log('Email sent successfully.');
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
  async validateMaxLicensesPerUser(user: User) {
    if (!user.maxActiveLicenses) {
      return;
    }
    const customers = await this.customersService.findAll({
      filters: [{ field: 'user.id', value: user.id }],
    });
    const filteredCustomers = customers.filter((customer) => customer.expireAt > new Date());
    if (filteredCustomers?.length >= user.maxActiveLicenses) {
      throw new UnprocessableEntityException('User has reached the maximum number of licenses');
    }
  }
}
