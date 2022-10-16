import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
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
  /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!.]).{8,64}$/;
export class CreateUserDto {
  @IsEmail()
  username: string;

  @Matches(passwordRegex)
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

  @IsEnum(ESESchool)
  customerId: ESESchool;

  @IsEnum(Gender)
  gender: Gender;

  @IsDate()
  @Type(() => Date)
  birthDate: Date;

  get displayName() {
    return this.firstName + ' ' + this.lastName;
  }
}
