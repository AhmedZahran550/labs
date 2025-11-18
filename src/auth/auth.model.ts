import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CredentialsDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  password: string;
}

export class SignUpDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  mobile: string;

  // @minDate()
  // birthDate: Date;
}

export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  MANAGER = 'manager',
  LEARNER = 'learner',
  INSTRUCTOR = 'instructor',
  LMS_ADMIN = 'lms_admin',
  RESELLER = 'reseller',
  SYSTEM_USER = 'system_user',
}

export const RolesArray = Object.values(Role);
