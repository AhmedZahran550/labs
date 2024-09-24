import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { CustomersService } from 'src/customers/customers.service';
import { Role } from 'src/common/models/role.model';
import { UsersService } from './users.service';
import { v4 as uuid } from 'uuid';
import { createReadStream } from 'fs';
import * as csvParser from 'csv-parser';

@Injectable()
export class UsersCSVService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private usersService: UsersService,
    private customersService: CustomersService
  ) {}

  async processCsv(filePath: string, headers: string[], noHeaders: boolean, userId: string) {
    const users = await this.parseCsv(filePath, headers, noHeaders);
    await this.createUsersFromCsv(users, userId);
  }

  private parseCsv(filePath: string, headers?: string[], noHeaders?: boolean): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const users = [];
      const options: csvParser.Options = noHeaders ? { headers, skipLines: 0 } : {};
      const stream = createReadStream(filePath)
        .pipe(csvParser(options))
        .on('data', (data) => {
          try {
            // Assuming data structure matches CreateUserDto
            const user = {
              firstName: data.firstName ?? data.First_Name ?? data.first_name ?? data.firstname ?? data.FirstName,
              lastName: data.lastName ?? data.Last_Name ?? data.last_name ?? data.lastname ?? data.LastName,
              roles: data.roles ?? data.role ?? data.Roles ?? data.Role,
              email: data.email ?? data.Email,
              password: data.password ?? data.Password ?? data.PassWord,
              gender: (data.gender ?? data.Gender).toLowerCase(),
              expire_date: data.expire_date ?? data.Expire_Date,
            };
            users.push(user);
          } catch (err) {
            reject(new Error(`Error processing row data: ${JSON.stringify(data)}. ${err.message}`));
          }
        })
        .on('end', () => {
          resolve(users);
        })
        .on('error', (error) => {
          reject(new Error(`Error reading CSV file: ${error.message}`));
        });
    });
  }

  async createUsersFromCsv(usersData: any[], userId: string) {
    try {
      const user = await this.usersService.findOne(userId,{ relations: ['customer'] });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found.`);
      }
      const customerId = user.customer.id;

      for (const userData of usersData) {
        const roles: Role[] = this.mapRoles(userData.roles);
        
        const expireAt = new Date(userData.expire_date).getTime();
        if (isNaN(expireAt)) {
          throw new BadRequestException(`Invalid expire_date for user: ${JSON.stringify(userData)}`);
        }

        const newUser = this.usersRepository.create({
          id: uuid(),
          createdBy: userId,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          password: userData.password,
          gender: userData.gender,
          roles: roles.length > 0 ? roles : [Role.LEARNER],
          customer: { id: customerId } as any,
          timestamp: new Date().toISOString(),
          title: 'Hero',
          forceChangePassword: false,
          emailVerified: true,
          setNewPassword: false,
          disabled: false,
          expireAt,
        } as Partial<User>);

        await this.usersRepository.save(newUser);
      }
    } catch (error) {
      console.error('Error creating users from CSV:', error);
      throw new InternalServerErrorException('Error creating users from CSV');
    }
  }

  private mapRoles(rolesString: string): Role[] {
    const roles: Role[] = [];
    if (rolesString.toLowerCase().includes('teacher') || rolesString.toLowerCase().includes('instructor')) {
      roles.push(Role.INSTRUCTOR);
    }
    if (rolesString.toLowerCase().includes('student') || rolesString.toLowerCase().includes('learner')) {
      roles.push(Role.LEARNER);
    }
    return roles;
  }
}
