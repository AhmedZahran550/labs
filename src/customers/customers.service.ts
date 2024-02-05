import { FirestoreService } from '@common/firestore.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';

const CUSTOMERS = 'customers';
@Injectable()
export class CustomersService extends FirestoreService<
  CreateCustomerDto,
  UpdateCustomerDto
> {
  constructor(@Inject(CACHE_MANAGER) cacheManager: CacheStore) {
    super(CUSTOMERS, cacheManager);
  }

  async updateCustomerOptions(
    id: string,
    { customerOptions }: UpdateCustomerDto,
  ) {
    const { experimentOptions } = await super.findOne(id);
    const modesKeys = Object.keys(experimentOptions.modes);
    modesKeys.length &&
      modesKeys.map((key) => {
        customerOptions.modes[key].enabled = experimentOptions.modes[key]
          .enabled
          ? customerOptions.modes[key].enabled
          : experimentOptions.modes[key].enabled;
        customerOptions.modes[key].arduino = experimentOptions.modes[key]
          .arduino
          ? customerOptions.modes[key].arduino
          : experimentOptions.modes[key].arduino;
      });
    if (customerOptions.programming) {
      customerOptions.programming.enabled =
        experimentOptions.programming?.enabled
          ? customerOptions?.programming?.enabled
          : experimentOptions?.programming?.enabled;
    }
    if (customerOptions.accessibility) {
      customerOptions.accessibility.enabled = experimentOptions.accessibility
        .enabled
        ? customerOptions.accessibility.enabled
        : experimentOptions.accessibility.enabled;
      customerOptions.accessibility.tobii.enabled = experimentOptions
        .accessibility.tobii.enabled
        ? customerOptions.accessibility.tobii.enabled
        : experimentOptions.accessibility.tobii.enabled;
      customerOptions.accessibility.voiceCommand.enabled = experimentOptions
        .accessibility.voiceCommand.enabled
        ? customerOptions.accessibility.voiceCommand.enabled
        : experimentOptions.accessibility.voiceCommand.enabled;
    }
 
    return super.update(id, JSON.parse(JSON.stringify({ customerOptions })));
  }
}
