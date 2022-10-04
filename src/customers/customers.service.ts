import { Injectable, Scope } from '@nestjs/common';
import { FirebaseService } from 'src/common/firebase.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

const CUSTOMERS = 'customers';
@Injectable({ scope: Scope.TRANSIENT })
export class CustomersService {
  constructor(
    private firebaseService: FirebaseService<
      CreateCustomerDto,
      UpdateCustomerDto
    >,
  ) {
    firebaseService.init(CUSTOMERS);
  }

  findAll() {
    return this.firebaseService.findAll();
  }

  findOne(id: string) {
    return this.firebaseService.findOne(id);
  }

  create(createExerciseDto: CreateCustomerDto) {
    return this.firebaseService.create(createExerciseDto);
  }

  set(id: string, createDto: CreateCustomerDto) {
    return this.firebaseService.set(id, createDto);
  }

  update(id: string, exerciseDto: UpdateCustomerDto) {
    return this.firebaseService.update(id, exerciseDto);
  }

  remove(id: string) {
    return this.firebaseService.remove(id);
  }
}
