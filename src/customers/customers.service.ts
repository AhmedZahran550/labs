import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FilterOperator } from 'nestjs-paginate';
import { DBService } from 'src/database/db.service';
import { DeepPartial, In, Repository, DataSource } from 'typeorm';
import { Customer } from 'src/database/entities/customer.entity';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { ExperimentService } from 'src/experiments/experiments.service';
import { QueryConfig, QueryOptions } from 'src/database/query-options';
import { AddLabsDto } from './dto/add-customer-labs.dto';
import { Lab } from 'src/database/entities/lab.entity';
import { Subscription, SubscriptionStatus } from 'src/database/entities/subscription.entity';
import { handleError } from 'src/database/db.errors';
import { v4 as uuid } from 'uuid';

export const CUSTOMER_PAGINATION_CONFIG: QueryConfig<Customer> = {
  sortableColumns: ['email', 'name'],
  filterableColumns: {
    email: [FilterOperator.ILIKE],
    type: [FilterOperator.EQ, FilterOperator.NULL],
    country: [FilterOperator.EQ],
  },
  searchableColumns: ['name', 'email'],
  defaultSortBy: [['name', 'ASC']],
};
@Injectable()
export class CustomersService extends DBService<Customer, CreateCustomerDto, UpdateCustomerDto> {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @Inject(forwardRef(() => ExperimentService))
    private ExperimentService: ExperimentService,
    @InjectRepository(Lab)
    private labRepository: Repository<Lab>,
    private dataSource: DataSource,
  ) {
    super(customerRepository, CUSTOMER_PAGINATION_CONFIG);
  }

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    try {
      const { subscriptionStartDate, subscriptionEndDate, subscriptionType, ...customerData } = createCustomerDto;

      return this.dataSource.transaction(async (transactionalEntityManager) => {
        customerData.id = uuid();
        const customer = transactionalEntityManager.create(Customer, customerData as DeepPartial<Customer>);
        const savedCustomer = await transactionalEntityManager.save(customer);
        const subscription = transactionalEntityManager.create(Subscription, {
          customer: savedCustomer,
          startDate: subscriptionStartDate,
          endDate: subscriptionEndDate,
          type: subscriptionType,
          status: SubscriptionStatus.ACTIVE, // NOTE: Assuming default status
          createdBy: savedCustomer.createdBy,
        });
        await transactionalEntityManager.save(subscription);
        return savedCustomer;
      });
    } catch (error) {
      handleError(error);
    }
  }

  async update(id: string, data: UpdateCustomerDto): Promise<Customer> {
    delete data.labs;
    delete data.classes;
    const entity = await this.findOneOrFail(id);
    if (data.experimentOptions) {
      data.experimentOptions = { ...entity.experimentOptions, ...data.experimentOptions };
    }
    const mergeEntity = this.customerRepository.merge(entity, data as any as DeepPartial<Customer>);
    return await this.customerRepository.save(mergeEntity);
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

  async getCustomerLabs(customerId: string, options: QueryOptions<Lab>) {
    return await this.ExperimentService.findAll({ ...options, where: { customers: { id: customerId } } });
  }

  async deleteCustomerLabs(labId: string, customerId: string) {
    const customer = await this.findOne(customerId, { relations: ['labs'] });
    if (!customer) {
      throw new NotFoundException(`Customer not found`);
    }

    const labExists = customer.labs.some((lab) => lab.id === labId);
    if (!labExists) {
      throw new NotFoundException(`Lab doesn't exist under this customer`);
    }

    customer.labs = customer.labs.filter((lab) => lab.id !== labId);
    await this.customerRepository.save(customer); // Make sure to use repository.save to update the customer entity

    return { message: 'Lab removed from customer successfully' };
  }

  async addLabsToCustomer(customerId: string, addLabsDto: AddLabsDto) {
    // Correctly find the customer with the relations
    const customer = await this.customerRepository.findOne({
      where: { id: customerId },
      relations: ['labs'],
    });

    if (!customer) {
      throw new NotFoundException(`Customer not found`);
    }

    // Find labs by their IDs using the find method with where clause
    const labs = await this.labRepository.find({
      where: { id: In(addLabsDto.labIds) },
    });

    if (labs.length !== addLabsDto.labIds.length) {
      throw new NotFoundException(`One or more labs not found`);
    }

    // Add the labs to the customer's labs array, avoiding duplicates
    customer.labs = [...new Set([...customer.labs, ...labs])];

    await this.customerRepository.save(customer);
    return { message: 'Labs added to customer successfully' };
  }
}
