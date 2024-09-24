import { IsArray, IsString } from "class-validator";

export class CreateUserToClassesEnrollmentDto {
  @IsArray()
  @IsString({ each: true })
  classIds: string[];
}