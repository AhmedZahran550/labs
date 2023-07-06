import { Type } from 'class-transformer';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ProgrammingType } from 'src/experiments/entities/experiment.entity';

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
export class CreateCourseDto {
  @IsOptional()
  id: string;

  @IsString()
  name: string;

  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => CourseExperiment)
  experiments: CourseExperiment[];

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => CourseUser)
  user: CourseUser;

  experimentOptions: {
    programming: {
      enabled: boolean;
      type: ProgrammingType;
    };
  };
}
