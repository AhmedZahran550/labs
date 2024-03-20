import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { License } from './entities/license.entity';
import { firestore } from '../firebase';
import { Page, PageDto } from '../common/paging/page.dto';
import { paginateFirestore } from '../common/paging/firebase.paging';
import { Customer } from 'src/customers/entities/customer.entity';
import { CreateCustomerDto } from 'src/customers/dto/create-customer.dto';
import { CustomersService } from 'src/customers/customers.service';
import { CourseLabsService } from 'src/courses/courseLabs.service';
import { UsersService } from 'src/users/users.service';
import { Role } from 'src/auth/auth.model';
import { Console } from 'console';
import { User } from 'src/auth/entities/user.entity';
import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { CoursesService } from 'src/courses/courses.service';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { Course } from 'src/courses/entities/course.entity';

@Injectable()
export class LicensesService {
  constructor(
    private customersService: CustomersService,
    private courseLabsService: CourseLabsService,
    private coursesService: CoursesService,
    private usersService: UsersService,
  ) {}
  create(createLicenseDto: CreateLicenseDto) {
    return 'This action adds a new license';
  }

  findAll() {
    return `This action return all documents`;
  }

  findOne(id: string) {
    return `This action updates find one document`;
  }

  async removeLicense(userId: string, licenseId: string) {
    try {
      // Fetch the customer document
      const customerDoc = await firestore.collection('customers').doc(licenseId).get();
      if (!customerDoc.exists) {
        throw new Error('Customer not found');
      }

      // Extract customer data
      const customerData = customerDoc.data();

      // Check if the customer's user ID matches the provided userId
      if (!customerData || !customerData.user || customerData.user.id !== userId) {
        return 'User does not have permission to delete this license';
      }

      // Delete customer document
      await firestore.collection('customers').doc(licenseId).delete();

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
      return 'All deleted';
    } catch (error) {
      throw new Error('Error removing customer, associated courses, and users: ' + error);
    }
  }

  async findAllLicense(userId: string, paging?: PageDto): Promise<Customer[]> {
    try {
      // Find the user by userId
      const user = await this.usersService.findOne(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Get all customers
      const allCustomers = await this.customersService.findAll();

      // Filter customers where user.id is equal to userId
      const filteredCustomers = allCustomers.filter((customer) => customer.user && customer.user.id === userId);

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

  async createCustomerWithDefaults(userId, createLicenseDto): Promise<CreateLicenseDto> {
    try {
      //Creates customer
      //1-Create Customer with default settings
      const createdCustomer = await this.createCustomer(userId, createLicenseDto);
      //2-Create one student under this customer
      const createdStudentUser = await this.createStudentUnderCustomer(createdCustomer);
      //3-Create one teacher under this customer
      const createdTeacherUser = await this.createTeacherUnderCustomer(createdCustomer);
      //4-Create one course with this new teacher you created and add student to it
      const createdCourse = await this.createCourse(
        createdTeacherUser.id,
        createdStudentUser,
        createLicenseDto.experiments,
      );
      //5-Generate token
      //6-Send emails with the URLs to the customer
      //(We need to get the email of the reseller and use it to send emails, or create a new email that sends emails)
      //await this.sendEmail(createdCustomer.email, createdCourse, createdStudentUser); 
      return createLicenseDto;
    } catch (error) {
      console.error(error);
    }
  }

  private async createCustomer(userId, createLicenseDto) {
    try {
      const { name, country, email, phoneNumber, experiments } = createLicenseDto;

      // Define the default experiment options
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
      const labs = experiments.map((experiment) => ({ name: experiment }));

      // Call the create method from the CustomersService directly
      const createdCustomer = await this.customersService.create({
        name,
        country,
        email,
        phoneNumber,
        vCode: '', // Assuming you have a default vCode
        experiment: {}, // Assuming you have a default experiment
        experimentOptions: defaultExperimentOptions,
        usersIds: [], // Assuming you have default usersIds
        maxConcurrentUsers: 99,
        maxUsers: 2,
        maxConcurrentSessionsPerUser: 99,
        allowConcurrentLogin: true, // Assuming you have default allowConcurrentLogin
        user: { id: userId },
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
        experiments.map(async (experiment) => {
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
      const emailStudentAdd = `Student.${name.replace(/ /g, '_')}@siminds.com`;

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
    }
  }

  private async createTeacherUnderCustomer(customer: CreateCustomerDto): Promise<User> {
    try {
      const name = customer.name;

      // Define default teacher email address
      const emailTeacherAdd = `Teacher.${name.replace(/ /g, '_')}@siminds.com`;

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
    }
  }

  private async createCourse(teacherUserId: string, studentUser: User, experiments: Experiment[]): Promise<Course> {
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
  }
  catch(error) {
    // Handle errors
    console.error(error);
    throw error;
  }

  async sendEmail(customerEmail: string, createdCourse: Course, createdStudentUser: User): Promise<void> {
    try {
      const links = []; // Array to store links

      // Retrieve the courseId from the subcollection "courses" inside the user document
      const userRef = firestore.collection('users').doc(createdStudentUser.id);
      const coursesSnapshot = await userRef.collection('courses').get();
      let courseId: string | null = null;

      coursesSnapshot.forEach((doc) => {
        courseId = doc.id;
      });

      if (!courseId) {
        throw new Error('Course not found for the user');
      }

      // Retrieve the course document
      const courseRef = firestore.collection('courses').doc(courseId);
      const labsSnapshot = await courseRef.collection('labs').get();

      // Loop through the labs subcollection to generate links for each record
      labsSnapshot.forEach((doc) => {
        const expKey = doc.id;

        // Encode the createdStudentUser data into the token payload
        const tokenPayload = {
          name: createdStudentUser.name,
          roles: createdStudentUser.roles,
          profile: {
            createdAt: createdStudentUser.timestamp,
            firstName: createdStudentUser.firstName,
            lastName: createdStudentUser.lastName,
            showPrivacyApproval: createdStudentUser.showPrivacyApproval,
            setNewPassword: createdStudentUser.setNewPassword,
            customer: { id: createdStudentUser.customer.id },
            expireAt: createdStudentUser.expireAt,
          },
          policies: createdStudentUser.policies,
          user_id: createdStudentUser.id,
          sub: createdStudentUser.id,
          email: createdStudentUser.email,
          email_verified: createdStudentUser.emailVerified,
          // Add any other relevant properties from createdStudentUser
        };

        // Encode the token payload as a base64 string
        const token = Buffer.from(JSON.stringify(tokenPayload)).toString('base64');

        const expLink = `siminds://home?expkey=${expKey}&courseId=${courseId}&token=${token}`;

        // Push the expKey, expName, and link into the links array
        links.push({ expKey, expName: doc.data().name, link: expLink });
      });

      // Format the email content with all the links
      let emailContent = 'Dear Customer,\n\nYou can access your experiments using the following links:\n\n';
      links.forEach((link) => {
        emailContent += `${link.expKey}: ${link.expName}\n${link.link}\n\n`;
      });

      // Send the email
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // Use `true` for port 465, `false` for all other ports
        auth: {
          user: 'mohamed.ahmed159840@gmail.com',
          pass: 'rjae kdzb addu lfvq',
        },
      });
      const info = await transporter.sendMail({
        to: customerEmail,
        from: 'mohamed.ahmed159840@gmail.com',
        subject: 'Your License Information',
        text: emailContent,
      });

      console.log('Email sent successfully.');
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('Error sending email');
    }
  }

  async updateExpireDate(userId: string, licenseId: string) {
    try {
      // Fetch the customer document
      const customerDoc = await firestore.collection('customers').doc(licenseId).get();
      if (!customerDoc.exists) {
        throw new Error('Customer not found');
      }

      // Extract customer data
      const customerData = customerDoc.data();

      // Check if the customer's user ID matches the provided userId
      if (!customerData || !customerData.user || customerData.user.id !== userId) {
        return 'User does not have permission to renew this license';
      }
      //Update the expiry date to be after one month from current time
      const customerRef = firestore.collection('customers');
      await customerRef.doc(licenseId).update({ expireAt: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000) });
      return 'License updated to one month from current time';
    } catch (error) {
      console.error('Error increasing expireAt for user:', error);
      throw new Error('Error increasing expireAt for user');
    }
  }
}
