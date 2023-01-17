import { FirestoreService } from '@common/firestore.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

const COURSES = 'courses';
export class CoursesService extends FirestoreService<
  CreateCourseDto,
  UpdateCourseDto
> {
  constructor() {
    super(COURSES);
  }
}
