import { FirestoreService } from '@common/firestore.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { Timestamp } from 'src/firebase';

const COURSES = 'courses';
export class CoursesService extends FirestoreService<
  CreateCourseDto,
  UpdateCourseDto
> {
  constructor() {
    super(COURSES);
  }
  mapper(doc: DocumentSnapshot) {
    const course = super.mapper(doc) ; 
    course.startDate = this.fromTimestamp(doc.data().startDate);
    course.endDate = this.fromTimestamp(doc.data().startDate);
    return course   ;
  }
}
