import { FirebaseService } from '@common/firebase.service';
import {
  BadRequestException,
  CACHE_MANAGER,
  Inject,
  Injectable,
  NotAcceptableException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Cache } from 'cache-manager';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { LTI1Dto, LTI3Dto } from '../auth/dto';
import { auth } from '../firebase';
import { Role } from './auth.model';
import { CreateUserDto } from './dto/create-user.dto';

const USERS = 'users';

const USERS_CACHE_KEY = 'users';

@Injectable()
export class AuthService extends FirebaseService<CreateUserDto, UpdateUserDto> {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {
    super(USERS);
  }

  async signUp(userDto: CreateUserDto) {
    try {
      const user = {
        email: userDto.username,
        emailVerified: false,
        password: userDto.password,
        displayName: userDto.displayName,
        disabled: false,
      };
      const newUser = await auth.createUser(user);
      await auth.setCustomUserClaims(newUser.uid, {
        roles: ['user', 'learner'],
        customerId: userDto.customerId,
      });
    } catch (error) {
      if (
        typeof error.code === 'string' &&
        (error.code as string).includes('auth/', 0)
      ) {
        throw new BadRequestException(error.code);
      }
      throw error;
    }
  }

  async authenticateWithLTI1(lti1Dto: LTI1Dto) {
    let users = await this.cacheManager.get<CreateUserDto[]>(USERS_CACHE_KEY);
    if (!users) {
      users = await this.findAll({
        filters: [{ field: 'username', value: lti1Dto.username }],
      });
      await this.cacheManager.set(USERS_CACHE_KEY, users, 60);
    }
    if (users && users.length > 0) {
      const user = users[0];
      const isMatch = await bcrypt.compare(lti1Dto.password, user.password);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const token = await auth.createCustomToken('1', {
        roles: [Role.LEARNER, Role.USER],
        profile: {
          displayName: 'Test account',
        },
      });

      return { token };
    } else {
      throw new UnauthorizedException('User not found');
    }
  }
}
