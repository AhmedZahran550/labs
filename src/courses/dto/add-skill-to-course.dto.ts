import { IsArray, IsString, ArrayNotEmpty } from 'class-validator';

export class AddSkillsToCourseDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  skillIds: string[];
}
