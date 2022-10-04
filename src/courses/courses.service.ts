import { Injectable, Scope } from '@nestjs/common';
import { FirebaseService } from 'src/common/firebase.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

const COURSES = 'courses';
@Injectable({ scope: Scope.TRANSIENT })
export class CoursesService {
  constructor(
    private firebaseService: FirebaseService<CreateCourseDto, UpdateCourseDto>,
  ) {
    firebaseService.init(COURSES);
  }

  async findAll() {
    return this.firebaseService.findAll();
  }

  async findOne(id: string) {
    return this.firebaseService.findOne(id);
  }

  async create(createExerciseDto: CreateCourseDto) {
    const serializedObj = JSON.parse(JSON.stringify(createExerciseDto));
    await this.firebaseService.create(serializedObj);
  }

  async set(id: string, createDto: CreateCourseDto) {
    return this.firebaseService.set(id, createDto);
  }

  async update(id: string, exerciseDto: UpdateCourseDto) {
    return this.firebaseService.update(id, exerciseDto);
  }

  remove(id: string) {
    return this.firebaseService.remove(id);
  }
}
