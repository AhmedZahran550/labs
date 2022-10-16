import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MinLength,
} from 'class-validator';

export enum Gender {
  male = 'male',
  female = 'female',
}
export enum ESESchool {
  school1 = 'school1',
  school2 = 'school2',
  school3 = 'school3',
}
export const passwordRegex =
  /^.*(?=.{8,})((?=.*[!@#$%^&*()\-_=+{};:,<.>]){1})(?=.*\d)((?=.*[a-z]){1})((?=.*[A-Z]){1}).*$$/;
export class CreateUserDto {
  @IsEmail()
  email: string;

  @Matches(passwordRegex, {
    message:
      'Password must contain at least 8 characters, one uppercase, one number and one special case character',
  })
  @IsString()
  password: string;

  @IsString()
  @MinLength(2)
  firstName: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  middleName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsUUID()
  ctoken: string;

  @IsEnum(ESESchool)
  school: ESESchool;

  @IsEnum(Gender)
  gender: Gender;

  @IsDate()
  @Type(() => Date)
  birthDate: Date;

  get displayName() {
    return this.firstName + ' ' + this.lastName;
  }
}
