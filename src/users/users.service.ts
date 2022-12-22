import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateRequest } from 'firebase-admin/auth';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { mapError } from '../common/firebaseErrors';
import { PageDto } from '../common/paging/page.dto';
import { auth, firestore, getAuth, Timestamp } from '../firebase';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

const USERS = 'users';
@Injectable()
export class UsersService {
  collection = firestore.collection(USERS);

  async findAll(pageDto: PageDto) {
    try {
      // const authUsers = await auth.listUsers(pageDto.limit ?? 1000);
      // const query = this.collection.orderBy('createdAt', 'asc');
      const dbUsers = await this.collection.get();
      // return authUsers.users.filter((u) => u.providerData?.length !== 0);
      // const page = await paginateFirestore(query, pageDto, this.mapper);
      // return page;
      return dbUsers.docs.map(this.mapper);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const userDoc = await this.collection.doc(id).get();
      return this.mapper(userDoc);
    } catch (error) {
      console.error(error);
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
        console.log('updating new user');
        record = await auth.updateUser(createUserDto.id, properties);
      } else {
        console.log('creating new user');
        record = await auth.createUser(properties);
      }

      await auth.setCustomUserClaims(record.uid, {
        roles: createUserDto.roles,
        profile: {
          createdAt: Date.now(),
          customer: {
            id: createUserDto.customer.id,
          },
        },
      });
      const timestamp = Timestamp.now();
      const userDoc = {
        ...createUserDto,
        timestamp,
        password: '',
        customer: {
          id: createUserDto.customer.id,
        },
      };
      delete userDoc.password;
      await this.collection.doc(record.uid).set(userDoc);
      return this.docToDto({ ...userDoc, id: record.uid });
    } catch (error) {
      if (error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      throw error;
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.getUser(id);
      const data: any = {
        ...user.customClaims,
      };
      if (updateUserDto.firstName) {
        data.profile = {
          ...data.profile,
          firstName: updateUserDto.firstName,
        };
      }
      if (updateUserDto.lastName) {
        data.profile = {
          ...data.profile,
          firstName: updateUserDto.lastName,
        };
      }
      if (updateUserDto.roles) {
        data.roles = updateUserDto.roles;
      }
      await auth.setCustomUserClaims(id, data);
      const dbUser = await this.collection.doc(id).get();
      if (dbUser.exists) {
        await this.collection
          .doc(id)
          .update({ ...dbUser.data(), ...updateUserDto });
      } else {
        await this.collection.doc(id).set({ ...updateUserDto });
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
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

  private async getUser(id: string) {
    const user = await getAuth().getUser(id);
    console.log(user);
    if (user) {
      const userDetails = await this.collection.doc(id).get();
      if (userDetails.exists) {
        // TODO add details to user
      }
    } else {
      throw new NotFoundException('Resource not found');
    }

    return user;
  }

  mapper(doc: DocumentSnapshot) {
    return this.docToDto({ ...doc.data(), id: doc.id });
  }

  docToDto(docData: any) {
    const user = {
      id: docData.id,
      ...docData,
    } as unknown as User;
    try {
      const timestamp = (docData as any).timestamp?.toDate();
      (user as any).timestamp = timestamp;
    } catch (error) {
      console.error(error);
    }
    return user;
  }
}
