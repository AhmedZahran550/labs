import { Injectable, NotFoundException } from '@nestjs/common';
import { Timestamp } from 'src/firebase';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { firestore } from '../firebase';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { CoursesService } from './courses.service';
import { CreateGroupDto } from 'src/customers/dto/create-group.dto';
import { UpdateGroupDto } from 'src/customers/dto/update-group.dto';
import { FirestoreService } from '@common/firestore.service';
import { plainToClass } from 'class-transformer';

const COURSES = 'courses';
const Users = 'users';
@Injectable()
export class CourseGroupsService {
  constructor(private coursesService: CoursesService) {}
  private collection = firestore.collection(COURSES);

  private getUsersCollection(courseId: string) {
    return this.collection.doc(courseId).collection(Users);
  }

  //   async findOne(courseId: string, groupId: string) {
  //     const usersRef = this.getUsersCollection(courseId);
  //     const doc = await usersRef.doc(userId).get();
  //     if (doc.exists) {
  //       return this.mapper(doc as any);
  //     }
  //   }

  //   async findAll(courseId: string) {
  //     const usersRef = this.getUsersCollection(courseId);
  //     const snapshot = await usersRef.get();
  //     if (snapshot?.docs) {
  //       return snapshot.docs.map(this.mapper);
  //     }
  //   }

  async set(courseId: string, groupId: string) {
    try {
        // Fetch the course data needed to add to each user's 'courses' subcollection
        const courseDocRef = firestore.collection('courses').doc(courseId);
        const courseDoc = await courseDocRef.get();
        if (!courseDoc.exists) {
          throw new NotFoundException('Course not found');
        }
        const courseData = courseDoc.data();
        const customerID = courseData.user.customer.id; // Extracting customer ID from course data
    
        // Reference to the specific group document within the customer's collection
        const groupDocRef = firestore.collection('customers').doc(customerID).collection('groups').doc(groupId);
        const groupDoc = await groupDocRef.get();
    
        // Check if the group document exists and has user records
        if (!groupDoc.exists || !groupDoc.data().users) {
          throw new NotFoundException('No user records found in this group or group does not exist');
        }
        const usersArray = groupDoc.data().users; // The array of user objects
        const groupName = groupDoc.data().name; // Assuming the group document has a 'name' field
    
        const batch = firestore.batch(); // Using a batch for atomic operations
    
        // Process each user object in the users array
        usersArray.forEach(user => {
          const userId = user.id; // Assuming each user object has an 'id' field
    
          // Reference to the course's 'users' subcollection
          const courseUsersRef = firestore.collection('courses').doc(courseId).collection('users');
          batch.set(courseUsersRef.doc(userId), user); // Add user data to course users
    
          // Access the student's courses subcollection
          const userCoursesCollectionRef = firestore.collection(`users/${userId}/courses`);
          batch.set(userCoursesCollectionRef.doc(courseId), { ...courseData }); // Add course data to the user's courses
        });
    
        // Update the course document with the new group info in the 'groups' array
        const groupInfo = { id: groupId, name: groupName };
        const updatedGroups = courseData.groups ? [...courseData.groups, groupInfo] : [groupInfo];
        batch.update(courseDocRef, { groups: updatedGroups });
    
        // Commit the batch operation
        await batch.commit();
    
        // Respond with a success message or any relevant data
        return { message: 'User records from group successfully added to course, updated in user courses, and course groups updated' };
      } catch (error) {
        console.error('Failed to add user records from group to course, update user courses, and update course groups:', error);
        throw error;
      }
  }

  async patch(courseId: string, userId: string, updateCourseEnrollmentDto: UpdateGroupDto) {
    try {
      const usersRef = this.getUsersCollection(courseId);
      const dtoData = {
        ...updateCourseEnrollmentDto,
      };
      await usersRef.doc(userId).set(dtoData, { merge: true });
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async delete(courseId: string, userId: string) {
    try {
      //Delete the user from the users subcollection inside the course
      const usersRef = this.getUsersCollection(courseId);
      await usersRef.doc(userId).delete();
      // Retrieve the user document from the "users" collection
      const userDocRef = await firestore.collection('users').doc(userId).get();
      if (!userDocRef.exists) {
        throw new NotFoundException('User not found');
      }
      await userDocRef.ref.collection('courses').doc(courseId).delete();
      // Respond with a success message or any relevant data
      return { message: 'Course enrollment deleted successfully' };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  private mapper(doc: DocumentSnapshot<any>) {
    const obj = { ...doc.data(), id: doc.id };
    try {
      obj.startDate = doc.data().startDate?.toDate();
      obj.endDate = doc.data().endDate?.toDate();
    } catch (error) {
      console.warn(error);
    }

    return obj;
  }
}
