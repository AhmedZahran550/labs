import { Transform } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinDate,
  ValidateIf,
} from 'class-validator';
import { Role } from 'src/auth/auth.model';

export class CreateUserDto {
  @IsOptional()
  @IsString()
  id: string;

  @IsString()
  password: string;

  @IsString()
  email: string;

  @IsOptional()
  @IsBoolean()
  emailVerified: boolean;

  @IsOptional()
  @IsString()
  displayName: string;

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
  customerId: string;

  @IsNotEmpty()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  @MinDate(new Date())
  expireAt: Date;
}
