import appConstants from '../../common/constants';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Role } from '../auth.model';
import { Policy, PolicyAction, Subject } from '../policies.types';

export enum Gender {
  male = 'male',
  female = 'female',
}

export class UserPolicy implements Policy {
  @IsString()
  @IsEnum(Subject, { each: true })
  subject: Subject;

  @IsArray()
  @IsEnum(PolicyAction, { each: true })
  actions: PolicyAction[];

  @IsString()
  @IsOptional()
  type?: 'allow' | 'deny';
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
  @IsBoolean()
  showPrivacyApproval: boolean;

  @IsOptional()
  @IsBoolean()
  setNewPassword: boolean;

  @IsOptional()
  @IsNumber()
  expireAt: number;

  @Transform(({ value }) => new Date(value))
  @IsOptional()
  @IsDate()
  birthDate: Date;

  @IsOptional()
  @IsString()
  grade: string;

  @ValidateIf(o => o.roles?.includes === Role.RESELLER)
  @IsNumber()
  maxActiveLicenses: number;

  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => UserPolicy)
  @IsArray()
  policies: UserPolicy[];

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
