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
}
export class CreateCourseDto {
  @IsOptional()
  id: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsDate()
  @Transform(({value}) => Timestamp.fromDate(value))
  startDate: Timestamp;

  @IsOptional()
  @IsDate()
  @Transform(({value}) => Timestamp.fromDate(value))
  endDate: Timestamp;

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
  weights: Weights;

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
