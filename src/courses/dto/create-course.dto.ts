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
import { Experiment } from './../../experiments/entities/experiment.entity';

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
  steps: number;
  @IsNumber()
  prequiz: number;
  @IsNumber()
  postquiz: number;
  @IsNumber()
  inputs: number;
  @IsNumber()
  components: number;
  @IsNumber()
  codingSkills: number;
  @IsNumber()
  exploration: number;
  @IsNumber()
  discipline: number;
  @IsNumber()
  timeManagement: number;
}
export class DisciplineOptions {
  @IsNumber()
  disciplineTimeInHours: number;
  @IsArray()
  @ValidateNested()
  dropLevels: {
    delayPercentage: number;
    dropPercentage: number;
  }[];
}
export class timeManagementOptions {
  @IsArray()
  @ValidateNested()
  delayOptions: {
    delayTimeInMinutes: number;
    dropPercentage: number;
  }[];
}
export class TimeRef {
  @IsObject()
  @Type(() => DisciplineOptions)
  @ValidateNested({ each: true }) 
  timeDisciplineOptions: DisciplineOptions;

  @IsObject()
  @Type(() => timeManagementOptions)
  @ValidateNested({ each: true })
  timeManagementOptions: timeManagementOptions;
}


export class ScorePerTrail {
  @IsNumber()
  secondTrail: number;
  @IsNumber()
  thirdTrail: number;
}

class ViewOnlyCondition {
  @IsNumber()
  threshold: number;
  @IsNumber()
  retries: number;
  @IsNumber()
  @IsOptional()
  timesToPlay?: number;
}
export class ExperimentOptions extends Experiment {
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ViewOnlyCondition)
  viewOnlyCondition?: ViewOnlyCondition;
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ViewOnlyCondition)
  testModeCondition?: ViewOnlyCondition;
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
  @Type(() => TimeRef)
  timeRef: TimeRef;

  @ValidateNested({ each: true })
  @Type(() => ExperimentOptions)
  experimentOptions?: ExperimentOptions;
}
