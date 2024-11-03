import { IsArray, IsString, IsOptional } from 'class-validator';

export class AddSkillsToCourseDto {
  @IsOptional() // Make the field optional
  @IsArray() // Ensure it's an array
  @IsString({ each: true }) // Ensure each element is a string
  skillsToAdd?: string[];

  @IsOptional() // Make the field optional
  @IsArray() // Ensure it's an array
  @IsString({ each: true }) // Ensure each element is a string
  skillsToRemove?: string[];
}
