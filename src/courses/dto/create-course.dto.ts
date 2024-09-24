import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ProgrammingType } from 'src/experiments/entities/experiment.entity';
import { Timestamp } from 'src/firebase';
import { Experiment } from './../../experiments/entities/experiment.entity';

export enum CourseStatus {
  ONLINE = 'online',
  DRAFT = 'draft',
}
export class Customer {
  @IsString()
  id: string;
}
export class CourseUser {
  @IsString()
  @IsOptional()
  id: string;

  @IsString()
  @IsOptional()
  displayName?: string;

  @IsObject()
  @ValidateNested()
  @IsOptional()
  @Type(() => Customer)
  customer?: Customer;
}
export class CourseExperiment {
  @IsString()
  id: string;
  @IsString()
  name: string;
  @IsString()
  curriculumType: string;
}
// export class CourseUser {
//   @IsString()
//   id: string;
// }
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

export class timeDrops {
  @IsNumber()
  firstDrop: number;
  @IsNumber()
  secondDrop: number;
  @IsNumber()
  thirdDrop: number;
}
export class TimeRef {
  @IsObject()
  @Type(() => timeDrops)
  @ValidateNested({ each: true })
  timeDisciplineDrops: timeDrops;

  @IsObject()
  @Type(() => timeDrops)
  @ValidateNested({ each: true })
  timeManagementDrops: timeDrops;
}

export class ScorePerTrail {
  @IsNumber()
  secondTrail: number;
  @IsNumber()
  thirdTrail: number;
}

export class Mode {
  @IsOptional()
  arduino: boolean;

  @IsOptional()
  enabled: boolean;
}

export class Modes {
  @ValidateNested()
  @Type(() => Mode)
  accessibilityMode: Mode;

  @ValidateNested()
  @Type(() => Mode)
  excerciseMode: Mode;

  @ValidateNested()
  @Type(() => Mode)
  testMode: Mode;

  @ValidateNested()
  @Type(() => Mode)
  viewOnlyMode: Mode;

  @ValidateNested()
  @Type(() => Mode)
  virtualMode: Mode;
}

export class Tobii {
  @IsOptional()
  enabled: boolean;
}

export class VoiceCommand {
  @IsOptional()
  enabled: boolean;
}

export class Accessibility {
  enabled: boolean; // Add this line to match AccessibilityDto
  @ValidateNested()
  @Type(() => Tobii)
  tobii: Tobii;

  @ValidateNested()
  @Type(() => VoiceCommand)
  voiceCommand: VoiceCommand;
}

export class Programming {
  @IsOptional()
  type: string;

  @IsOptional()
  enabled: boolean;
}

export class TestModeCondition {
  @IsNumber()
  threshold: number;
  @IsNumber()
  timesToPlay: number;
}

export class ExperimentOptions{
  @IsOptional()
  @IsNumber()
  exercisePlayTimes: number;
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => TestModeCondition)
  testModeCondition?: TestModeCondition;
  @ValidateNested()
  @Type(() => Modes)
  modes: Modes;

  @ValidateNested()
  @Type(() => Accessibility)
  accessibility: Accessibility;

  @ValidateNested()
  @Type(() => Programming)
  programming: Programming;
}

export class CreateCourseDto {
  @IsOptional()
  id: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  shortName?: string;

  @IsString()
  @IsOptional()
  desc?: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsString()
  courseType?: string;

  @IsEnum(CourseStatus)
  @IsOptional()
  @Transform(({ value }) => value ?? CourseStatus.ONLINE)
  status: CourseStatus = CourseStatus.ONLINE;

  @IsNumber()
  @IsOptional()
  numberOfLabs?: number;

  @Transform(({ value }) => new Date(value))
  @IsDate()
  startDate: Date;

  @Transform(({ value }) => new Date(value))
  @IsDate()
  endDate: Date;

  @IsNumber()
  badgePercent: number;

  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => CourseExperiment)
  experiments: CourseExperiment[];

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

  @ValidateNested()
  @Type(() => CourseUser)
  user: CourseUser;
}
