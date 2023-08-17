import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateRequest } from 'firebase-admin/auth';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { mapError } from '../common/firebaseErrors';
import { PageDto } from '../common/paging/page.dto';
import { Timestamp, auth, firestore } from '../firebase';
import { UpdateUserDto } from './dto/update-user.dto';

const USERS = 'users';
@Injectable()
export class UsersService {
  collection = firestore.collection(USERS);

  async findAll(pageDto: PageDto) {
    try {
      const dbUsers = await this.collection.limit(100).get();
      return dbUsers.docs.map(this.mapper);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const userDoc = await this.collection.doc(id).get();
      if (userDoc.exists) {
        const user = this.mapper(userDoc);
        return user;
      }
    } catch (error) {
      // console.error(error);
      throw error;
    }
  }

  async set(createUserDto: CreateUserDto) {
    try {
      const properties: CreateRequest = {
        email: createUserDto.email,
        displayName: createUserDto.displayName,
        emailVerified: createUserDto.emailVerified,
        password: createUserDto.password,
        disabled: createUserDto.disabled,
      };

      let record;
      if (createUserDto.id) {
        record = await auth.updateUser(createUserDto.id, properties);
      } else {
        record = await auth.createUser(properties);
        createUserDto.showPrivacyApproval = true ;
      }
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
      await auth.setCustomUserClaims(record.uid, claims);
      const timestamp = Timestamp.now();
      const userDoc = {
        id: record.uid,
        ...createUserDto,
        timestamp,
        password: '',
        customer: {
          id: createUserDto.customer.id,
        },
      };
      !!createUserDto.policies &&
        (userDoc.policies = JSON.parse(JSON.stringify(createUserDto.policies)));
      delete userDoc.password;
      await this.collection.doc(record.uid).set(userDoc);
      return userDoc;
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
    await auth.updateUser(id, properties);
    await this.collection.doc(id).update({ disabled: true });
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
    !!userDto.policies && (customClaims.policies = userDto.policies);
    !!userDto.roles && (customClaims.roles = userDto.roles);
    !!userDto.customer && (profile.customer = userDto.customer);
    !!userDto.expireAt && (profile.expireAt = userDto.expireAt);
    !!userDto.firstName && (profile.firstName = userDto.firstName);
    !!userDto.lastName && (profile.lastName = userDto.lastName);
    !!userDto.setNewPassword &&
      (profile.setNewPassword = userDto.setNewPassword);
    if (
      !(userDto?.showPrivacyApproval ?? true) ||
      userDto?.showPrivacyApproval
    ) {
      profile.showPrivacyApproval = userDto.showPrivacyApproval;
    }
    await auth.setCustomUserClaims(id, {
      ...customClaims,
      profile,
    });

    delete (userDto as any).timestamp;
    delete userDto.password;
    const newDto = JSON.parse(JSON.stringify(userDto));
    await this.collection.doc(id).update(newDto);
    return newDto;
  }

  async remove(id: string) {
    try {
      await this.collection.doc(id).delete({
        exists: true,
      });
      await auth.deleteUser(id);
    } catch (error) {
      if (Array.isArray(error.code) && error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      mapError(error);
    }
  }

  async impersonate(id: string) {
    try {
      const token = await auth.createCustomToken(id);
      return { token };
    } catch (error) {
      // console.error(error);
      throw error;
    }
  }

  mapper(doc: DocumentSnapshot) {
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
    return user;
  }
}
