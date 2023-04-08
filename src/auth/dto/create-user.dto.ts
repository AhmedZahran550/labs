import appConstants from '@common/constants';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';
import { User } from 'src/auth/entities/user.entity';
import { Role } from '../auth.model';
import { Policy } from '../policies.types';

export enum Gender {
  male = 'male',
  female = 'female',
}

export class UserCustomer {
  @IsString()
  @Length(4, 50)
  id: string;
}
export class CreateUserDto {
  @IsOptional()
  @IsString()
  id: string;

  @Matches(appConstants.passwordPattern, {
    message:
      'Password must contain at least 8 characters, one uppercase, one number and one special case character',
  })
  password: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @Length(2, 50)
  title: string;

  @IsOptional()
  @IsBoolean()
  emailVerified: boolean;

  @IsOptional()
  @IsBoolean()
  forceChangePassword: boolean;

  @IsString()
  @Length(3, 50)
  firstName: string;

  @IsString()
  @Length(3, 50)
  lastName: string;

  @IsArray()
  @IsEnum(Role, { each: true })
  roles: Role[];

  @IsEnum(Gender)
  gender: Gender;

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => UserCustomer)
  customer: UserCustomer;

  @IsOptional()
  @IsBoolean()
  disabled: boolean;

  @IsOptional()
  @IsNumber()
  expireAt: number;

  @IsOptional()
  @IsNumber()
  policies: Policy[];

  get displayName() {
    return this.firstName + ' ' + this.lastName;
  }

  hasRole(role) {
    return this.roles?.includes(role);
  }
  hasAnyRole(...roles) {
    roles.forEach((role) => {
      return this.roles?.includes(role);
    });
  }
}
