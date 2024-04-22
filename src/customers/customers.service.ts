import { FirestoreService } from '@common/firestore.service';
import { CreateCustomerDto, CreateUserDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { Customer } from './entities/customer.entity';
import { DocumentData, DocumentSnapshot } from 'firebase-admin/firestore';

export const CUSTOMERS = 'customers';
@Injectable()
export class CustomersService extends FirestoreService<CreateCustomerDto, UpdateCustomerDto> {
  constructor(@Inject(CACHE_MANAGER) cacheManager: CacheStore) {
    super(CUSTOMERS, cacheManager);
  }

  async updateCustomerOptions(id: string, { customerOptions }: UpdateCustomerDto) {
    const { experimentOptions } = await super.findOne(id);
    const modesKeys = Object.keys(experimentOptions.modes);
    modesKeys.length &&
      modesKeys.map((key) => {
        customerOptions.modes[key].enabled = experimentOptions.modes[key].enabled
          ? customerOptions.modes[key].enabled
          : experimentOptions.modes[key].enabled;
        customerOptions.modes[key].arduino = experimentOptions.modes[key].arduino
          ? customerOptions.modes[key].arduino
          : experimentOptions.modes[key].arduino;
      });
    if (customerOptions.programming) {
      customerOptions.programming.enabled = experimentOptions.programming?.enabled
        ? customerOptions?.programming?.enabled
        : experimentOptions?.programming?.enabled;
    }
    if (customerOptions.accessibility) {
      customerOptions.accessibility.enabled = experimentOptions.accessibility.enabled
        ? customerOptions.accessibility.enabled
        : experimentOptions.accessibility.enabled;
      customerOptions.accessibility.tobii.enabled = experimentOptions.accessibility.tobii.enabled
        ? customerOptions.accessibility.tobii.enabled
        : experimentOptions.accessibility.tobii.enabled;
      customerOptions.accessibility.voiceCommand.enabled = experimentOptions.accessibility.voiceCommand.enabled
        ? customerOptions.accessibility.voiceCommand.enabled
        : experimentOptions.accessibility.voiceCommand.enabled;
    }

    return super.update(id, JSON.parse(JSON.stringify({ customerOptions })));
  }

  mapper(doc: DocumentSnapshot<DocumentData>):CreateCustomerDto {
    const customerData = doc.data();
    const customerDto: CreateCustomerDto = {
      ...customerData,
      id: doc.id,
      // Map other properties from customerData to CreateCustomerDto
      name: customerData.name,
      experiment: customerData.experiment,
      vCode: customerData.vCode,
      usersIds: customerData.usersIds,
      maxConcurrentUsers: customerData.maxConcurrentUsers,
      maxUsers: customerData.maxUsers,
      maxConcurrentSessionsPerUser: customerData.maxConcurrentSessionsPerUser,
      allowConcurrentLogin: customerData.allowConcurrentLogin,
      country: customerData.country,
      email: customerData.email,
      phoneNumber: customerData.phoneNumber,
      user: customerData.user
    };
    try {
      const timestamp = customerData.timestamp?.toDate();
      const expireAt = customerData.expireAt?.toDate();
      (customerDto as any).timestamp = timestamp;
      (customerDto as any).expireAt = expireAt;
    } catch (error) {
      console.error(error);
    }
    return customerDto;
  }
}
