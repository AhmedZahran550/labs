import { FirestoreService } from '@common/firestore.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Injectable,Inject } from '@nestjs/common';
import { CACHE_MANAGER,CacheStore } from '@nestjs/cache-manager';


const CUSTOMERS = 'customers';
@Injectable()
export class CustomersService extends FirestoreService<
  CreateCustomerDto,
  UpdateCustomerDto
> {
  constructor(@Inject(CACHE_MANAGER) cacheManager: CacheStore) {
    super(CUSTOMERS,cacheManager);
  }
}
