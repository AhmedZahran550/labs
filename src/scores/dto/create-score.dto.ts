import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Course } from 'src/courses/entities/course.entity';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { User } from 'src/auth/entities/user.entity';

export class ScoreSummary {
  @IsNumber()
  questions: number;
  @IsNumber()
  percentage: number;
  @IsNumber()
  errors: number;
  @IsNumber()
  duration: number;
}
export class ScoreHistory {
  @IsString()
  exerciseId: string;
  @IsNumber()
  percentageId: number;
}

export class CreateScoreDto {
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
  @IsArray()
  @Type(() => ScoreHistory)
  scoreHistory: ScoreHistory[];

  user?: Partial<User>;
  course?: Partial<Course>;
  lab?: Partial<Experiment>;
}
