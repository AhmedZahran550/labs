import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Course } from 'src/courses/entities/course.entity';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { User } from 'src/auth/entities/user.entity';
import { ScoreItem } from '../../exercises/score.calculator';
import { Timestamp } from 'firebase-admin/firestore';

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

export class ScoreHistory {
  @IsString()
  exerciseId: string;
  @IsNumber()
  totalScore: number;
  @IsNumber()
  codingSkills: number;
  @IsNumber()
  technicalSkills: number;
  @IsNumber()
  scientificThinking: number;
  @IsNumber()
  dataAnalysis: number;
  @IsNumber()
  application: number;
  @IsNumber()
  exploration: number;
  @IsNumber()
  timeManagement: number;
  @IsNumber()
  timeDiscipline: number;
  @IsString()
  @IsOptional()
  mode?: string;
  @IsString()
  @IsOptional()
  duration?: number;
  @IsString()
  timestamp?: Timestamp;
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

  @ValidateNested()
  @IsNotEmpty()
  @IsArray()
  @Type(() => ScoreHistory)
  scoreHistory: ScoreHistory[];

  user?: Partial<User>;
  course?: Partial<Course>;
  lab?: Partial<Experiment>;
}
