import { Injectable, NotFoundException } from '@nestjs/common';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { mapError } from 'src/common/firebaseErrors';
import { UseNotFoundInterceptor } from 'src/common/notFound.decorator';
import { paginateFirestore } from 'src/common/paging/firebase.paging';
import { PageDto } from 'src/common/paging/page.dto';
import { firestore, Timestamp, getAuth, auth } from '../firebase';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateUserRolesDto } from './dto/create-userRoles.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

const USERS = 'users';
@Injectable()
export class UsersService {
  collection = firestore.collection(USERS);

  async set(id: string, createUserDto: CreateUserDto) {
    const currentUser = await this.collection.doc(id).get();
    let createdAt;
    if (currentUser.exists) {
      createdAt = currentUser.data().createdAt;
    } else {
      createdAt = Timestamp.now();
    }

    await this.collection.doc(id).set({ ...createUserDto, createdAt });
  }

  async findAll(pageDto: PageDto) {
    try {
      const authUsers = await auth.listUsers(100);
      // const query = this.collection.orderBy('createdAt', 'asc');
      // const dbUsers = await this.collection.get();
      return authUsers.users.filter((u) => u.providerData?.length !== 0);
      // const page = await paginateFirestore(query, pageDto, this.mapper);
      // return page;
    } catch (error) {
      console.error(error);
    }
  }

  @UseNotFoundInterceptor()
  async findOne(id: string) {
    try {
      const authUser = await auth.getUser(id);
      return { ...authUser, id: authUser.uid };
    } catch (error) {
      console.error(error);
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.getUser(id);
      const data: any = {
        ...user.customClaims,
      };
      if (updateUserDto.displayName) {
        data.profile = {
          displayName: updateUserDto.displayName,
        };
      }
      if (updateUserDto.roles) {
        data.roles = updateUserDto.roles;
      }
      await getAuth().setCustomUserClaims(id, data);
      // await this.collection.doc(id).update({ ...updateUserDto });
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
