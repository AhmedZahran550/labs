import { FirestoreService } from '@common/firestore.service';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CreateRequest } from 'firebase-admin/auth';
import { DocumentData, DocumentSnapshot, FieldValue } from 'firebase-admin/firestore';
import { User } from 'src/auth/entities/user.entity';
import { mapError } from '../common/firebaseErrors';
import { Timestamp, auth, firestore } from '../firebase';
import { UpdateUserDto } from './dto/update-user.dto';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { CustomersService } from '../customers/customers.service';
import { Role } from 'src/auth/auth.model';

const USERS = 'users';
@Injectable()
export class UsersService extends FirestoreService<User> {
  constructor(
    @Inject(CACHE_MANAGER) cacheManager: CacheStore,
    private customerService: CustomersService,
  ) {
    super(USERS, cacheManager);
  }
  collection = firestore.collection(USERS);

  async create(user: User): Promise<User> {
    try {
      if (user?.customer?.id) {
        const customer = await this.customerService.findOne(user?.customer?.id);
        if (customer.usersIds?.length >= customer.maxUsers)
          throw new ForbiddenException(' Unable to add a new user.Maximum user limit reached');
      }
      const properties = this.getRequestProperties(user);
      const record = await auth.createUser(properties);
      user.showPrivacyApproval = true;
      return this.set(record.uid, user);
    } catch (error) {
      if (error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      throw error;
    }
  }

  async set(id: string, createUserDto: User): Promise<User> {
    try {
      const properties = this.getRequestProperties(createUserDto);
      const record = await auth.updateUser(id, properties);
      const profile: any = {
        createdAt: Date.now(),
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName,
        showPrivacyApproval: createUserDto.showPrivacyApproval,
        setNewPassword: createUserDto.setNewPassword,
        customer: {
          id: createUserDto.customer.id,
        },
      };

      !!createUserDto.expireAt && (profile.expireAt = createUserDto.expireAt);
      const claims: any = {
        roles: createUserDto.roles,
        profile,
      };
      !!createUserDto.policies && (claims.policies = createUserDto.policies);
      !!createUserDto.maxActiveLicenses && (claims.maxActiveLicenses = createUserDto.maxActiveLicenses);
      await auth.setCustomUserClaims(record.uid, claims);
      const timestamp = Timestamp.now();
      const newUser = new User({
        ...createUserDto,
        id: record.uid,
        timestamp,
        password: '',
        customer: {
          id: createUserDto.customer.id,
        },
      });
      !!createUserDto.policies && (newUser.policies = JSON.parse(JSON.stringify(createUserDto.policies)));
      delete newUser.password;
      await super.set(record.uid, newUser);
      if (createUserDto.customer?.id) {
        this.customerService.update(createUserDto.customer?.id, {
          usersIds: FieldValue.arrayUnion(id) as any,
        });
      }
      return newUser;
    } catch (error) {
      if (error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      throw error;
    }
  }

  async deleteAccount(id: string) {
    const properties: CreateRequest = {};
    properties.disabled = true;
    const user = await auth.updateUser(id, properties);
    await this.collection.doc(id).update({ disabled: true });
    if (user.customClaims?.profile?.customer?.id) {
      this.customerService.update(user.customClaims?.profile?.customer?.id, {
        usersIds: FieldValue.arrayRemove(id) as any,
      });
    }
  }

  async update(id: string, userDto: UpdateUserDto) {
    try {
      console.log('userDto', userDto);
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
      !!userDto.policies && (customClaims.policies = userDto.policies);
      !!userDto.roles && (customClaims.roles = userDto.roles);
      !!userDto.maxActiveLicenses && (customClaims.maxActiveLicenses = userDto.maxActiveLicenses);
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
      await this.collection.doc(id).update(newDto);
      return newDto;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await auth.deleteUser(id);
      return await this.remove(id);
    } catch (error) {
      if (Array.isArray(error.code) && error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      mapError(error);
    }
  }

  private getRequestProperties(user: User) {
    const properties: CreateRequest = {
      email: user.email,
      displayName: user.displayName,
      emailVerified: user.emailVerified,
      password: user.password,
      disabled: user.disabled,
    };
    return properties;
  }

  mapper(doc: DocumentSnapshot<DocumentData>) {
    const user = {
      ...doc.data(),
      id: doc.id,
    };
    try {
      const timestamp = (user as any).timestamp?.toDate();
      (user as any).timestamp = timestamp;
    } catch (error) {
      console.error(error);
    }
    return user as User;
  }
}
