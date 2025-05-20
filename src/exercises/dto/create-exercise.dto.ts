import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { UserDto } from 'src/common/models/user.model';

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

  @IsNumber()
  @IsOptional()
  mark: number;

  @IsString()
  @IsOptional()
  type: string;
}

export class Component {
  @IsString()
  id: string;
  @IsBoolean()
  isCorrect: boolean;
}

export class ScientificThinking {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested()
  @Type(() => Question)
  @IsArray()
  questions: Question[];
}
export class TechnicalSkills {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested()
  @IsArray()
  @Type(() => Component)
  components: Component[];
}
export class Connection {
  @IsString()
  id: string;

  @IsString()
  @IsOptional()
  type: string;

  @IsArray()
  values: string[];

  @IsNumber()
  trials: number;
}

export class ExcerciseItem {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested()
  @IsArray()
  @Type(() => Question)
  questions: Question[];

  @IsOptional()
  marks: number;
}
export class Application {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested()
  @IsArray()
  @Type(() => Connection)
  connections: Connection[];
}

export class DataAnalysis {
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => Duration)
  time: Duration;

  @ValidateNested()
  @IsArray()
  @Type(() => Question)
  questions: Question[];
}

class MindUp {
  opened: number;
  total: number;
}
export class Extras {
  mindUp: MindUp;
}

export class CreateExerciseDto {
  @IsOptional()
  @IsString()
  closeMode: string;

  @IsOptional()
  @IsString()
  experimentId: string;

  @IsOptional()
  @IsString()
  courseId: string;

  @IsNotEmpty()
  mode: string;

  @ValidateNested()
  @IsOptional()
  @IsNotEmpty()
  @Type(() => ScientificThinking)
  scientificThinking: ScientificThinking;

  @ValidateNested()
  @IsOptional()
  @IsNotEmpty()
  @Type(() => TechnicalSkills)
  technicalSkills: TechnicalSkills;

  @ValidateNested()
  @IsOptional()
  @IsNotEmpty()
  @Type(() => ExcerciseItem)
  codingSkills: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @IsNotEmpty()
  @Type(() => Application)
  application: Application;

  @ValidateNested()
  @IsOptional()
  @IsNotEmpty()
  @Type(() => DataAnalysis)
  dataAnalysis: DataAnalysis;

  // new excercise structure
  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  components: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  stepCluster: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  preQuiz: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  postQuiz: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  backgroundInfo: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  hypothesis: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  measurement: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  research: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  userInputs: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  graphType: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  graphAnalysis: ExcerciseItem;

  @ValidateNested()
  @IsOptional()
  @Type(() => ExcerciseItem)
  equation: ExcerciseItem;

  @IsOptional()
  @Type(() => Extras)
  extras?: Extras;

  user: UserDto;

  sessionId: string;
}
