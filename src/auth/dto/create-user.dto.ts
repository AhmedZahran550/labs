import { Transform } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinDate,
  ValidateIf,
} from 'class-validator';
import { Role } from '../auth.model';

export enum Gender {
  male = 'male',
  female = 'female',
}

export const passwordRegex =
  /^.*(?=.{8,})((?=.*[!@#$%^&*()\-_=+{};:,<.>]){1})(?=.*\d)((?=.*[a-z]){1})((?=.*[A-Z]){1}).*$$/;
export class CreateUserDto {
  @IsOptional()
  @IsString()
  id: string;

  @Matches(passwordRegex, {
    message:
      'Password must contain at least 8 characters, one uppercase, one number and one special case character',
  })
  password: string;

  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsOptional()
  @IsString()
  lastName: string;

  @IsOptional()
  @IsArray()
  roles: string[];

  @ValidateIf(
    (o) =>
      o.roles?.includes(Role.INSTRUCTOR) === true ||
      o.roles?.includes(Role.LEARNER) === true ||
      o.roles?.includes(Role.LMS_ADMIN) === true,
  )
  @IsNotEmpty()
  @IsString()
  customerId: string;

  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  @MinDate(new Date())
  expireAt: Date;

  get displayName() {
    return this.firstName + ' ' + this.lastName;
  }
}
