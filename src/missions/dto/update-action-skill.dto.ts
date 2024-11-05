// src/missions/dto/update-action-skills.dto.ts
import { IsString, IsNotEmpty, IsArray, ValidateNested, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class SkillDto {
  @IsString()
  skillId: string;

  @IsNumber()
  @IsNotEmpty()
  weight: number;
}

export class UpdateActionSkillsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SkillDto)
  @IsOptional()
  skillsToAdd?: SkillDto[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skillsToRemove?: string[];
}
