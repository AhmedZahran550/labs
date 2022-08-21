import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';

export class Duration {
  @IsNumber()
  start: number;

  @IsNumber()
  end: number;
}

export class Question {
  @IsString()
  id: string;

  @IsNotEmpty()
  @IsArray()
  answers: string[];

  @IsNotEmpty()
  @IsBoolean()
  isCorrect: boolean; // TODO remove later after validating score from BE
}

export class ScientificThinking {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested({ each: true })
  @Type(() => Question)
  @IsArray()
  questions: Question[];
}

export class Component {
  @IsString()
  id: string;
  @IsBoolean()
  isCorrect: boolean;
}

export class TechnicalSkills {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => Component)
  components: Component[];
}
export class Connection {
  id: string;
  type: string;
  values: string[];
  trials: number;
}
export class Application {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => Connection)
  connections: Connection[];
}

export class CreateExerciseDto {
  @IsNotEmpty()
  mode: string;
}
