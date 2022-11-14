import { FirebaseService } from '@common/firebase.service';
import {
  BadRequestException,
  CACHE_MANAGER,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Cache } from 'cache-manager';
import { CreateRequest } from 'firebase-admin/auth';
import { CoursesService } from 'src/courses/courses.service';
import { CourseExperiment } from 'src/courses/dto/create-course.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { LTI1Dto } from '../auth/dto';
import { auth } from '../firebase';
import { Role } from './auth.model';
import { Roles } from './decorator';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import eseCoursesData from './ese.courses.data';

const USERS = 'users';

const USERS_CACHE_KEY = 'users';

const eseIdsMap = new Map<string, string>();
eseIdsMap.set('school1', 'zyuN55j9Qdyibph5K0kP');
eseIdsMap.set('school2', 'pPLwVpsjJrJn9OPV7ofu');
eseIdsMap.set('school3', 'xZ2IiXCFnhzMBMA5lYMR');

@Injectable()
export class AuthService extends FirebaseService<CreateUserDto, UpdateUserDto> {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private coursesService: CoursesService,
  ) {
    super(USERS);
  }

  async signUp(userDto: CreateUserDto) {
    try {
      const displayName =
        userDto.displayName ?? userDto.firstName + ' ' + userDto.lastName;
      const user = {
        email: userDto.email,
        emailVerified: false,
        password: userDto.password,
        disabled: false,
      };
      const customerId = eseIdsMap.get(userDto.school);
      const newUser = await auth.createUser(user);
      await auth.setCustomUserClaims(newUser.uid, {
        roles: ['user', 'learner'],
        customerId,
        profile: {
          displayName,
          customerId,
          customer: {
            id: customerId,
          },
        },
      });
      const cleanUserDto = { ...userDto } as CreateUserDto;
      delete cleanUserDto.password;
      delete cleanUserDto.ctoken;
      await this.set(newUser.uid, cleanUserDto);
      await this.coursesService.create({
        name: 'ese course',
        experiments: eseCoursesData as CourseExperiment[],
        user: {
          id: newUser.uid,
        },
      });
    } catch (error) {
      console.error(error);
      if (
        typeof error.code === 'string' &&
        (error.code as string).includes('auth/', 0)
      ) {
        throw new BadRequestException(error.code);
      }
      throw error;
    }
  }

  async adminSignup(userDto: CreateAdminUserDto) {
    try {
      const user: CreateRequest = {
        email: userDto.email,
        emailVerified: false,
        password: userDto.password,
        disabled: false,
        displayName: (userDto.firstName = ' ' + userDto.lastName),
      };
      const customerId = eseIdsMap.get(userDto.school);
      const newUser = await auth.createUser(user);
      await auth.setCustomUserClaims(newUser.uid, {
        roles: [Role.USER, Role.LMS_ADMIN],
        profile: {
          firstName: userDto.firstName,
          lastName: userDto.lastName,
          customer: {
            id: customerId,
          },
        },
      });
      const cleanUserDto = { ...userDto } as CreateUserDto;
      delete cleanUserDto.password;
      delete cleanUserDto.ctoken;
      await this.set(newUser.uid, cleanUserDto);
    } catch (error) {
      console.error(error);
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
    console.log(lti1Dto);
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
