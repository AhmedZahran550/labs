import { Type } from 'class-transformer';
import { IsNumber, IsNotEmpty, IsObject, ValidateNested, IsString, IsOptional } from 'class-validator';

class SkillsDto {
  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  criticalThinking: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  exploration: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  timeManagement: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  problemSolving: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  technicalSkills: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  appliedLearning: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  dataAnalysis: number;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  discipline: number;
}

class ScoreDto {
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => SkillsDto)
  skills: SkillsDto;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  total: number;
}

export class CreateLeaderboardDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  rank: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ScoreDto)
  score: ScoreDto;
}
