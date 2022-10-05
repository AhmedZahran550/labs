import { FirebaseService } from 'src/common/firebase.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

const CUSTOMERS = 'customers';
export class CustomersService extends FirebaseService<
  CreateCustomerDto,
  UpdateCustomerDto
> {
  constructor() {
    super(CUSTOMERS);
  }
}
