import { FirebaseService } from 'src/common/firebase.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

const COURSES = 'courses';
export class CoursesService extends FirebaseService<
  CreateCourseDto,
  UpdateCourseDto
> {
  constructor() {
    super(COURSES);
  }
}
