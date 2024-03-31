import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';

export class CourseUser {
  @IsString()
  id: string;
}

export class CreateClassDto {
  @IsOptional()
  id: string;

  @IsString()
  name: string;

  @IsString()
  @IsString()
  description: string;

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => CourseUser)
  user: CourseUser;

  @IsArray()
  @IsString({each:true})
  @ArrayMaxSize(100)
  students:string [];
}
