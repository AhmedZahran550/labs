import { EmailService } from '@common/email.service';
import { FirestoreService } from '@common/firestore.service';
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { CoursesService } from 'src/courses/courses.service';
import { CustomersService } from 'src/customers/customers.service';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { LTI1Dto } from '../auth/dto';
import { auth } from '../firebase';
import { Role } from './auth.model';
import { CreateUserDto } from './dto/create-user.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
const USERS = 'users';

const USERS_CACHE_KEY = 'users';

@Injectable()
export class AuthService extends FirestoreService<
  CreateUserDto,
  UpdateUserDto
> {
  constructor(
    @Inject(CACHE_MANAGER) cacheManager: Cache,

    @Inject(forwardRef(() => CoursesService))
    private coursesService: CoursesService,
    private emailService: EmailService,
    private customersService: CustomersService,
  ) {
    super(USERS, cacheManager);
  }

  async impersonate(id: string) {
    try {
      const token = await auth.createCustomToken(id);
      return { token };
    } catch (error) {
      throw error;
    }
  }

  async authenticateWithLTI1(lti1Dto: LTI1Dto) {
    const token = await auth.createCustomToken('1', {
      roles: [Role.LEARNER, Role.USER],
      profile: {
        displayName: 'Test account',
      },
    });
    return { token };
    // let users = await this.cacheManager.get<CreateUserDto[]>(USERS_CACHE_KEY);
    // if (!users) {
    //   users = await this.findAll({
    //     filters: [{ field: 'username', value: lti1Dto.username }],
    //   });
    //   await this.cacheManager.set(USERS_CACHE_KEY, users, 60);
    // }
    // if (users && users.length > 0) {
    //   const user = users[0];
    //   const isMatch = await bcrypt.compare(lti1Dto.password, user.password);
    //   if (!isMatch) {
    //     throw new UnauthorizedException('Invalid credentials');
    //   }

    //   const token = await auth.createCustomToken('1', {
    //     roles: [Role.LEARNER, Role.USER],
    //     profile: {
    //       displayName: 'Test account',
    //     },
    //   });

    //   return { token };
    // } else {
    //   throw new UnauthorizedException('User not found');
    // }
  }
}
