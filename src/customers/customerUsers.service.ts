import { Injectable } from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { UsersService } from 'src/users/users.service';
import { QueryOptions } from 'src/database/query-options';
import { User } from 'src/database/entities/user.entity';
import { FindOneOptions } from 'typeorm';

@Injectable()
export class CustomerUsersService {
  constructor(private readonly usersService: UsersService) {}

  async findAll(customerId: string, query: QueryOptions<User>) {
    try {
      return this.usersService.findAll({
        ...query,
        where: { customer: { id: customerId } },
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findById(customerId: string, userId: string, options?: FindOneOptions<User>) {
    const user = await this.usersService.findOneBy({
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
    });
    return user;
  }

  async set(createUserDto: CreateUserDto) {
    return this.usersService.createUser(createUserDto);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, { ...updateUserDto });
  }

  async remove(id: string) {
    return this.usersService.softDelete(id);
  }
}
