import { ForbiddenException, Injectable } from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { UsersService } from 'src/users/users.service';
import { firestore } from '../firebase';
import { User } from 'src/auth/entities/user.entity';
import { paginateFirestore } from '../common/paging/firebase.paging';
import { PageDto } from '../common/paging/page.dto';

const USERS = 'users';
@Injectable()
export class CustomerUsersService {
  constructor(private readonly usersService: UsersService) {}

  collection = firestore.collection(USERS);

  async findAll(customerId: string, paging?: PageDto) {
    try {
      const query = this.collection.where('customer.id', '==', customerId);
      const res = await paginateFirestore<User>(
        query,
        paging,
        this.usersService.mapper,
      );
      return res;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findById(customerId: string, userId: string) {
    try {
      const userDoc = await this.collection.doc(userId).get();
      if (userDoc.exists && customerId !== userDoc.data().customer.id) {
        throw new ForbiddenException('access denied');
      }
      return this.usersService.mapper(userDoc);
    } catch (error) {
      console.error(error);
    }
  }

  async set(createUserDto: CreateUserDto) {
    return this.usersService.create(new User({ ...createUserDto }));
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, new User({ ...updateUserDto }));
  }

  async remove(id: string) {
    return this.usersService.remove(id);
  }
}
