import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ProgrammingType } from 'src/experiments/entities/experiment.entity';
import { Timestamp } from 'src/firebase';

export class CourseExperiment {
  @IsString()
  id: string;
  @IsString()
  name: string;
  @IsString()
  curriculumType: string;
}
export class CourseUser {
  @IsString()
  id: string;
}
export class Weights {
  @IsNumber()
  steps: string;
  @IsNumber()
  prequiz: string;
  @IsNumber()
  postquiz: string;
  @IsNumber()
  inputs: string;
  @IsNumber()
  components: string;
}
export class TimeRef {
  @IsNumber()
  weight: number;
  @IsNumber()
  estimatedTime: number;
  @IsArray()
  @ValidateNested()
  delayOptions: {
    delayTimeInMinutes: number;
    dropPercentage: number;
  }[];
}

export class ScorePerTrail {
  @IsNumber()
  secondTrail: number;
  @IsNumber()
  thirdTrail: number;
}
export class CreateCourseDto {
  @IsOptional()
  id: string;

  @IsString()
  name: string;

  @IsOptional()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @IsOptional()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @IsNumber()
  @IsObject()
  badgePercent: number;

  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => CourseExperiment)
  experiments: CourseExperiment[];

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => CourseUser)
  user: CourseUser;

  @IsOptional()
  @Type(() => Weights)
  @ValidateNested({ each: true })
  weights: Weights;

  @IsObject()
  @Type(() => ScorePerTrail)
  @ValidateNested({ each: true })
  scorePerTrail: ScorePerTrail;

  @IsOptional()
  @IsNumber()
  disciplineTime: number;

  @IsOptional()
  @Type(() => TimeRef)
  timeRef: TimeRef;

  experimentOptions: {
    programming: {
      enabled: boolean;
      type: ProgrammingType;
    };
  };
}
