import { Injectable } from '@nestjs/common';
import {
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from 'firebase-admin/firestore';
import { firestore } from '../firebase';
import { CourseLabDto } from './dto/create-CourseLab.dto';

const COURSES = 'courses';
const Labs = 'labs';
@Injectable()
export class CourseLabsService {
  private collection = firestore.collection(COURSES);

  private getLabsCollection(courseId: string) {
    return this.collection.doc(courseId).collection(Labs);
  }

  async findOne(courseId: string, labId: string) {
    const labsRef = this.getLabsCollection(courseId);
    const doc = await labsRef.doc(labId).get();
    if (doc.exists) {
      return this.mapper(doc as any);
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
