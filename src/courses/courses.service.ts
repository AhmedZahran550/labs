import { FirestoreService } from '@common/firestore.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { DocumentSnapshot } from 'firebase-admin/firestore';


const COURSES = 'courses';
export class CoursesService extends FirestoreService<
  CreateCourseDto,
  UpdateCourseDto
> {
  constructor() {
    super(COURSES);
  }

  async update(id: string, updateDto: UpdateCourseDto) {
    const updateData: any = { ...updateDto };
    if (updateDto.endDate) {
      updateData.endDate = this.toTimestamp(updateDto.endDate);
    }
    if (updateDto.startDate) {
      updateData.startDate = this.toTimestamp(updateDto.startDate);
    }
    return this.collection.doc(id).update(updateData);
  }

  mapper(doc: DocumentSnapshot) {
    const newDoc = super.mapper(doc) ; 
    newDoc.startDate = this.fromTimestamp(doc.data().startDate);
    newDoc.endDate = this.fromTimestamp(doc.data().endDate);
    return newDoc   ;
  }
}
