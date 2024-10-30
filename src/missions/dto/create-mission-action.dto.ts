import { IsString, IsNotEmpty, IsArray, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

// SkillDto definition
class SkillDto {
  @IsString()
  skillId: string;

  @IsNumber()
  @IsNotEmpty()
  weight: number;
}

// ActionDto definition
export class ActionDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SkillDto)
  skills: SkillDto[];
}

// CreateMissionActionsDto now directly accepts an array of ActionDto
export class CreateMissionActionsDto extends Array<ActionDto> {}
