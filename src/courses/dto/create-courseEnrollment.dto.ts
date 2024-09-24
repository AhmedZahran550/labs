import { IsArray, IsString } from "class-validator";

export class CreateEnrollmentDto {
  @IsArray()
  @IsString({ each: true })
  userIds: string[];
}