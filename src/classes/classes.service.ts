import { Injectable } from '@nestjs/common';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { firestore } from '../firebase';
import { FirestoreService } from '../common/firestore.service';
import { User } from 'src/auth/entities/user.entity';
import { DocumentSnapshot } from 'firebase-admin/firestore';


const CLASSES = 'classes';
export class ClassesService extends FirestoreService<
  CreateClassDto,
  UpdateClassDto
> {
  constructor() {
    super(CLASSES);
  }
}
