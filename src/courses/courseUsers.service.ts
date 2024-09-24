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
import { UsersService } from 'src/users/users.service';
import { QueryOptions } from 'src/database/query-options';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 as uuid } from 'uuid';

@Injectable()
export class CourseUsersService {
  constructor(
    private coursesService: CoursesService,
    private usersService: UsersService,
    @InjectRepository(StudentCourse)
    private readonly studentCourseRepository: Repository<StudentCourse>,
  ) {}

  async findAll(courseId: string) {
    const { users } = await this.coursesService.findOne(courseId,{ relations: ['users'] });
    return users;
  }

  async addUsers(courseId: string, usersId: string[]) {
    const users = await this.usersService.findManyByIds(usersId);
    const course = await this.coursesService.findOne(courseId, { relations: ['users'] });

    if (users.length !== usersId.length || !course) {
      throw new Error('Users or Course not found');
    }

    const studentCourses = users.map((user) => {
      const studentCourse = this.studentCourseRepository.create(); // Use correct class name
      studentCourse.id = uuid()
      studentCourse.createdBy = course.createdBy;
      studentCourse.user = user;
      studentCourse.course = course;
      return studentCourse;
    });

    await this.studentCourseRepository.save(studentCourses);
  }

  async removeCourseUser(id: string, courseId: string) {
    const course = await this.coursesService.findOne(courseId, { relations: ['users'] });
    if (!course) {
      throw new NotFoundException(`course not Found`);
    }
    course.users = course.users.filter((user) => user.id !== id);
    return await course.save();
  }
}
