import { Injectable } from '@nestjs/common';
import { FirebaseService } from 'src/common/firebase.service';
import { firestore } from 'src/firebase';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

const CUSTOMERS = 'customers';
@Injectable()
export class CustomersService {
  collection = firestore.collection(CUSTOMERS);

  constructor(
    private firebaseService: FirebaseService<
      CreateCustomerDto,
      UpdateCustomerDto
    >,
  ) {
    firebaseService.init(CUSTOMERS);
  }

  async findAll() {
    return this.firebaseService.findAll();
  }

  async findOne(id: string) {
    return this.firebaseService.findOne(id);
  }

  async create(createExerciseDto: CreateCustomerDto) {
    return this.firebaseService.create(createExerciseDto);
  }

  async set(id: string, createDto: CreateCustomerDto) {
    return this.firebaseService.set(id, createDto);
  }

  async update(id: string, exerciseDto: Partial<CreateCustomerDto>) {
    return this.firebaseService.update(id, exerciseDto);
  }

  remove(id: string) {
    return this.firebaseService.remove(id);
  }
}
