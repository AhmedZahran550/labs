import { FirestoreService } from '@common/firestore.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

const CUSTOMERS = 'customers';
export class CustomersService extends FirestoreService<
  CreateCustomerDto,
  UpdateCustomerDto
> {
  constructor() {
    super(CUSTOMERS);
  }
}
