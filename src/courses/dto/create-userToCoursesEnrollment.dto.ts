import { IsArray, IsString } from "class-validator";

export class CreateUserToCoursesEnrollmentDto {
  @IsArray()
  @IsString({ each: true })
  courseIds: string[];
}