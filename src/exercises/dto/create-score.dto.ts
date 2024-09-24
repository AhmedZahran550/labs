import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { ScoreItem } from '../score.calculator';
import { Timestamp } from 'firebase-admin/firestore';
import { UserDto } from '../../common/models/user.model';
import { CreateCourseDto } from '../../courses/dto/create-course.dto';

export class ScoreSummary {
  @IsNumber()
  @IsOptional()
  questions: number;
  @IsNumber()
  percentage: number;
  @IsNumber()
  @IsOptional()
  errors: number;
  @IsNumber()
  @IsOptional()
  duration: number;
  @IsNumber()
  marks: number;
  @IsNumber()
  @IsOptional()
  weight?: number;
  @IsNumber()
  @IsOptional()
  showBadge?: boolean;
  @IsNumber()
  @IsOptional()
  disciplineBadge?: boolean;
  @IsOptional()
  achievements?: Record<string, number>;
}

export class CreateScoreDto {
  @IsOptional()
  @IsString()
  id: string;
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  technicalSkills: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  scientificThinking: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  dataAnalysis: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  application: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  codingSkills: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  timeManagement: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  timeDiscipline: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  totalScore: ScoreSummary;

  @ValidateNested()
  @IsNotEmpty()
  @Type(() => ScoreSummary)
  exploration: ScoreSummary;


  user?: Partial<UserDto>;
  course?: Partial<CreateCourseDto>;
  lab?: Partial<Experiment>;

  @IsOptional()
  mode?: string;

  @IsOptional()
  assignmentName?: string;
}
