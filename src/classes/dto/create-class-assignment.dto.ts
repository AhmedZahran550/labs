import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
  IsBoolean,
} from 'class-validator';

enum ProgrammingType {
  smcq = 'smcq',
  scratch = 'scratch',
  frq = 'frq',
  none = 'none',
}

class ExerciseMode {
  @IsNumber()
  estimatedTime: number;
}

class TestMode {
  @IsNumber()
  estimatedTime: number;
}

class VirtualMode {
  @IsNumber()
  estimatedTime: number;
}

export class TimeRef {
  @ValidateNested()
  @Type(() => ExerciseMode)
  excerciseMode: ExerciseMode;

  @ValidateNested()
  @Type(() => TestMode)
  testMode: TestMode;

  @ValidateNested()
  @Type(() => VirtualMode)
  virtualMode: VirtualMode;
}

class Programming {
  @IsBoolean()
  enabled: boolean;

  @IsEnum(ProgrammingType)
  type: ProgrammingType;
}

class Mode {
  @IsOptional()
  @IsBoolean()
  arduino: boolean;

  @IsOptional()
  @IsBoolean()
  enabled: boolean;
}

class Modes {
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

class Tobii {
  @IsOptional()
  @IsBoolean()
  enabled: boolean;
}

class VoiceCommand {
  @IsOptional()
  @IsBoolean()
  enabled: boolean;
}

class Accessibility {
  @IsBoolean()
  enabled: boolean;

  @ValidateNested()
  @Type(() => Tobii)
  tobii: Tobii;

  @ValidateNested()
  @Type(() => VoiceCommand)
  voiceCommand: VoiceCommand;
}

class Experiment {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ValidateNested()
  @Type(() => TimeRef)
  timeRef: TimeRef;

  @ValidateNested()
  @Type(() => Programming)
  programming: Programming;

  @ValidateNested()
  @Type(() => Modes)
  modes: Modes;

  @ValidateNested()
  @Type(() => Accessibility)
  accessibility: Accessibility;
}

export class CreateClassAssignmentDto {
  @IsString()
  name: string;

  @IsString()
  desc: string;

  @ValidateNested()
  @Type(() => Experiment)
  experiment: Experiment;

  classId: string;
}
