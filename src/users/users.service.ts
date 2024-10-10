import { Injectable, BadRequestException, NotFoundException, ForbiddenException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FilterOperator } from 'nestjs-paginate';
import { DBService } from 'src/database/db.service';
import { In, Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { FieldValue } from 'firebase-admin/firestore';
import { Timestamp, auth } from '../firebase';
import { CreateRequest } from 'firebase-admin/auth';
import { UserDto, UserDto as authUser } from 'src/common/models/user.model';
import { CustomersService } from 'src/customers/customers.service';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { mapError } from '@common/firebaseErrors';
import { QueryConfig } from 'src/database/query-options';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

export const USER_PAGINATION_CONFIG: QueryConfig<User> = {
  sortableColumns: ['email', 'firstName', 'lastName', 'createdAt'],
  filterableColumns: {
    createdBy: [FilterOperator.EQ],
    email: [FilterOperator.ILIKE],
    type: [FilterOperator.EQ],
  },
  defaultSortBy: [['email', 'ASC']],
};
@Injectable()
export class UsersService extends DBService<User, CreateUserDto | UserDto, UpdateUserDto> {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private customersService: CustomersService,
    @Inject(CACHE_MANAGER) cacheManager: CacheStore,
  ) {
    super(userRepository, USER_PAGINATION_CONFIG, cacheManager);
  }

  async FireBaseAuthUser(createUserDto: CreateUserDto) {
    const properties = this.getRequestProperties(createUserDto);
    const record = await auth.createUser(properties);
    const profile: any = {
      createdAt: Date.now(),
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      showPrivacyApproval: createUserDto.showPrivacyApproval,
      setNewPassword: createUserDto.setNewPassword,
      customer: {
        id: createUserDto.customer?.id,
      },
    };

    !!createUserDto.expireAt && (profile.expireAt = createUserDto.expireAt);
    const claims: any = {
      roles: createUserDto.roles,
      profile,
    };
    !!createUserDto.policies && (claims.policies = createUserDto.policies);
    await auth.setCustomUserClaims(record.uid, claims);
    createUserDto.password && delete createUserDto.password;
    return { ...createUserDto, id: record.uid };
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    try {
      const customer = await this.customersService.findOne(createUserDto.customer?.id, {});
      if (!customer) {
        throw new NotFoundException(`Customer with ID ${createUserDto.customer?.id} not found.`);
      }
      const usersCount = await this.getCount({ where: { customer: { id: customer.id } } });
      if (usersCount >= customer.maxUsers) {
        throw new ForbiddenException(' Unable to add a new user.Maximum user limit reached');
      }
      const record = await this.FireBaseAuthUser(createUserDto);
      // !!createUserDto.policies && (newUser.policies = JSON.parse(JSON.stringify(createUserDto.policies)));
      return await super.set({ ...record, customer, type: createUserDto.roles[0] } as any);
    } catch (error) {
      if (error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      throw error;
    }
  }

  async update(id: string, userDto: UpdateUserDto) {
    const properties: CreateRequest = {};
    !!userDto.email && (properties.email = userDto.email);
    !!userDto.displayName && (properties.displayName = userDto.displayName);
    if (userDto.emailVerified !== undefined) {
      properties.emailVerified = userDto.emailVerified;
    }
    if (userDto.disabled !== undefined) {
      properties.disabled = userDto.disabled;
    }
    if (userDto.password !== undefined) {
      properties.password = userDto.password;
    }

    if (Object.keys(properties).length > 0) {
      await auth.updateUser(id, properties);
    }
    const authUser = await auth.getUser(id);
    const customClaims = authUser.customClaims;
    const profile = {
      ...customClaims.profile,
    };
    // Check if the user is expired
    const isExpired = profile.expireAt && new Date(profile.expireAt) < new Date();
    if (isExpired && !userDto.expireAt) {
      // Only throw an error if the user is expired and we are not trying to update the expireAt field
      throw new ForbiddenException('Cannot update user: the user account is expired.');
    }

    // Allow updating expireAt even if the account is expired
    if (userDto.expireAt) {
      profile.expireAt = userDto.expireAt;
    }
    !!userDto.policies && (customClaims.policies = userDto.policies);
    !!userDto.roles && (customClaims.roles = userDto.roles);
    !!userDto.customer && (profile.customer = userDto.customer);
    !!userDto.expireAt && (profile.expireAt = userDto.expireAt);
    !!userDto.firstName && (profile.firstName = userDto.firstName);
    !!userDto.lastName && (profile.lastName = userDto.lastName);
    typeof userDto.setNewPassword === 'boolean' && (profile.setNewPassword = userDto.setNewPassword);
    typeof userDto.showPrivacyApproval === 'boolean' && (profile.showPrivacyApproval = userDto.showPrivacyApproval);

    await auth.setCustomUserClaims(id, {
      ...customClaims,
      profile,
    });
    delete (userDto as any).timestamp;
    delete userDto.password;
    const newDto = JSON.parse(JSON.stringify(userDto));
    await super.update(id, newDto);
    return newDto;
  }

  async deleteAccount(id: string) {
    const properties: CreateRequest = {};
    properties.disabled = true;
    const user = await auth.updateUser(id, properties);
    if (user) {
      await super.softDelete(id);
    }
  }

  async remove(id: string) {
    try {
      await auth.deleteUser(id);
      return await this.delete(id);
    } catch (error) {
      // TODO check logic and replace with handleError function
      if (Array.isArray(error.code) && error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      mapError(error);
    }
  }
  private getRequestProperties(user: CreateUserDto) {
    const properties: CreateRequest = {
      email: user.email,
      displayName: user.displayName,
      emailVerified: user.emailVerified,
      password: user.password,
      disabled: user.disabled,
    };
    return properties;
  }

  mapper(user: User) {
    return user;
  }
}
