import { ForbiddenException, Injectable } from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { UsersService } from 'src/users/users.service';
import { firestore } from '../firebase';
import { UserDto } from 'src/common/models/user.model';
import { paginateFirestore } from '../common/paging/firebase.paging';
import { PageDto } from '../common/paging/page.dto';
import { PaginateQuery } from 'nestjs-paginate';
import { FindOneEntityOptions, QueryOptions } from 'src/database/query-options';
import { User } from 'src/database/entities/user.entity';

@Injectable()
export class CustomerUsersService {
  constructor(private readonly usersService: UsersService) {}

  async findAll(customerId: string, query: QueryOptions<User>) {
    try {
      return this.usersService.findAll({
        ...query,
        where: { customer: { id: customerId } },
        enableCache: false, // Disable caching here
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findById(customerId: string, userId: string, options?: FindOneEntityOptions<User>) {
    try {
      const user = this.usersService.findOneBy({
        ...options,
        relations: ['customer'],
        select: {
          customer: {
            id: true,
          },
        },
        where: {
          id: userId,
          customer: {
            id: customerId,
          },
        },
        enableCache: false, // Disable caching here
      });
      if (!user) {
        throw new ForbiddenException('access denied');
      }
      return user;
    } catch (error) {
      console.error(error);
    }
  }

  async set(createUserDto: CreateUserDto) {
    return this.usersService.createUser(createUserDto);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, { ...updateUserDto });
  }

  async remove(id: string) {
    return this.usersService.deleteAccount(id);
  }
}
