import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
      const authUsers = await auth.listUsers(pageDto.limit ?? 1000);
      // const query = this.collection.orderBy('createdAt', 'asc');
      // const dbUsers = await this.collection.get();
      return authUsers.users.filter((u) => u.providerData?.length !== 0);
      // const page = await paginateFirestore(query, pageDto, this.mapper);
      // return page;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOne(id: string) {
    try {
      const authUser = await auth.getUser(id);
      return { ...authUser, id: authUser.uid };
    } catch (error) {
      console.error(error);
    }
  }

  async create(createUserDto: CreateUserDto) {
    try {
      const record = await auth.createUser({
        email: createUserDto.email,
        displayName: createUserDto.displayName,
        emailVerified: createUserDto.emailVerified,
        password: createUserDto.password,
      });
      await auth.setCustomUserClaims(record.uid, {
        roles: createUserDto.roles,
        profile: {
          createdAt: Date.now(),
          expireIn: createUserDto.expireIn,
          customer: {
            id: createUserDto.customerId,
          },
        },
      });
      const timestamp = Timestamp.now();
      const userDoc = {
        ...createUserDto,
        timestamp,
        password: '',
        customer: {
          id: createUserDto.customerId,
        },
      };
      delete userDoc.password;
      delete userDoc.customerId;
      await this.collection.doc(record.uid).set(userDoc);
    } catch (error) {
      if (error.code?.includes('auth/')) {
        throw new BadRequestException(error.message, error.code);
      }
      throw error;
    }
  }

  // async set(id: string, createUserDto: CreateUserDto) {
  //   const currentUser = await this.collection.doc(id).get();
  //   let createdAt;
  //   if (currentUser.exists) {
  //     createdAt = currentUser.data().createdAt;
  //   } else {
  //     createdAt = Timestamp.now();
  //   }

  //   await this.collection.doc(id).set({ ...createUserDto, id, createdAt });
  // }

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
      !!updateUserDto.customerId &&
        (data.customer = { id: updateUserDto.customerId });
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

  async setRoles(id: string, roles: string[]) {
    const user = await this.getUser(id);
    const data = {
      ...user.customClaims,
      roles,
    };
    await getAuth().setCustomUserClaims(id, data);
  }

  async remove(id: string) {
    try {
      await this.collection.doc(id).delete({
        exists: true,
      });
    } catch (error) {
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

  private mapper(doc: DocumentSnapshot) {
    const user = {
      id: doc.id,
      ...doc.data(),
      createdAt: (doc as any).data().createdAt?.toDate(),
    } as unknown as User;
    return user;
  }
}
