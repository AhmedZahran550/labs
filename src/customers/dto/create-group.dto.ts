import { Type } from 'class-transformer';
import { IsArray, IsEmail, IsOptional, IsString, ValidateNested } from 'class-validator';

class CreateUserDto {
  @IsString()
  id: string;

  @IsString()
  displayName: string;

  @IsEmail()
  email: string;
}
export class CreateGroupDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsArray()
  @Type(() => CreateUserDto)
  users: CreateUserDto[];
}
