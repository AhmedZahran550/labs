import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsNumber, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';

class MissionStatement {
  @IsString()
  en: string;

  @IsString()
  ar: string;
}

export class Resistor {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsNumber()
  value: number;

  @IsOptional()
  @IsIn(['R', 'C'])
  type?: 'R' | 'C';
}
class Narration {
  @IsString()
  enUrl: string;

  @IsString()
  arUrl: string;
}
export class Step {
  @IsString()
  id: string;

  @IsString()
  summaryEn: string;

  @IsString()
  summaryAr: string;

  summary?: {
    text: Localize;
  };

  modes: {
    test: any;
  };

  order?: number;

  hideTitle: boolean;

  timer: timer;

  mindUp: mindUp;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StepDetail)
  details: StepDetail[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvatarHint)
  avatarHints?: AvatarHint[];

  @IsOptional()
  @ValidateNested()
  @Type(() => Narration)
  narration?: Narration;
}
class image {
  url?: string;
}
class timer {
  timeInSeconds: number;
}
class mindUp {
  expId?: string;
  stepId?: string;
  summary?: Localize;
  title: Localize;
}
class Point {
  @IsNumber()
  X: number;

  @IsNumber()
  Y: number;
}

class Graph {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Point)
  points: Point[];
}
class StepDetail {
  @IsString()
  en: string;

  @IsString()
  ar: string;

  text?: Localize;

  image?: image;

  @IsOptional()
  @ValidateNested()
  @Type(() => Graph)
  graph?: Graph;
}

class AvatarHint {
  @IsString()
  en: string;

  @IsString()
  ar: string;

  @IsOptional()
  @IsNumber()
  duration?: number;
}

class Component {
  @IsString()
  key: string;

  @IsBoolean()
  correct: boolean;
}

class Capacitor {
  @IsString()
  name: string;

  @IsNumber()
  value: number;
}

class UserInputReading {
  @IsArray()
  @IsNumber({}, { each: true })
  maxValue: number[];

  @IsArray()
  @IsNumber({}, { each: true })
  minValue: number[];

  @IsOptional()
  @IsObject()
  lcd?: {
    line1: string;
    line2?: string;
  };
}

class UserInput {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserInputReading)
  readings: UserInputReading[];
}

class Survey {
  @IsString()
  id: string;
}

class InputValidation {
  @IsIn(['number', 'equation'])
  type: 'number' | 'equation';

  @IsString()
  maxValue: number | string;

  @IsString()
  minValue: number | string;

  @IsOptional()
  @IsString()
  defaultValue?: number | string;
}

class MetadataResistorItem {
  @IsString()
  id: string;
}

class MetadataResistors {
  @IsNumber()
  totalNumber: number;

  @IsIn(['random', 'fixed'])
  type: 'random' | 'fixed';

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MetadataResistorItem)
  items?: MetadataResistorItem[];
}

class MetadataCapacitors {
  @IsNumber()
  totalNumber: number;

  @IsIn(['random', 'fixed'])
  type: 'random' | 'fixed';

  @IsOptional()
  @IsArray()
  items?: { id: string }[];
}

class MetadataTimeRef {
  @IsNumber()
  estimatedTimeInMinutes: number;
}

class Metadata {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InputValidation)
  inputValidation?: InputValidation[];

  @IsOptional()
  @ValidateNested()
  @Type(() => MetadataResistors)
  resistors?: MetadataResistors;

  @IsOptional()
  @ValidateNested()
  @Type(() => MetadataCapacitors)
  capacitors?: MetadataCapacitors;

  @IsOptional()
  @ValidateNested()
  @Type(() => MetadataTimeRef)
  timeRef?: MetadataTimeRef;
}

class TimeRefMode {
  @IsNumber()
  estimatedTime: number;
}

class TimeRef {
  @ValidateNested()
  @Type(() => TimeRefMode)
  testMode: TimeRefMode;

  @ValidateNested()
  @Type(() => TimeRefMode)
  excerciseMode: TimeRefMode;

  @ValidateNested()
  @Type(() => TimeRefMode)
  virtualMode: TimeRefMode;
}

export class Localize {
  @IsString()
  @IsOptional()
  ar?: string;

  @IsString()
  @IsOptional()
  en?: string;
}
class Avatar {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsBoolean()
  enabled: boolean;
}

class LeaderboardMode {
  @IsString()
  mode: string;
}

class LeaderboardLevel {
  @IsString()
  level: string;
}

class Leaderboard {
  @IsBoolean()
  enabled: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LeaderboardMode)
  modes: LeaderboardMode[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LeaderboardLevel)
  levels: LeaderboardLevel[];
}

class InfoGraph {
  @IsString()
  textEn: string;

  @IsString()
  textAr: string;
}

class PreQuiz {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Question)
  preQuizQuestions: Question[];
}

class Question {
  @IsString()
  id: string;

  @IsBoolean()
  isMultipleAnswers: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Answer)
  answers: Answer[];

  @IsString()
  questionEn: string;

  @IsString()
  questionAr: string;
}

class Answer {
  @IsString()
  en: string;

  @IsString()
  ar: string;

  @IsBoolean()
  correct: boolean;
}

export class PostAnswer {
  @IsString()
  @IsOptional()
  en?: string;

  @IsString()
  @IsOptional()
  ar?: string;

  @IsBoolean()
  correct: boolean;

  @IsObject()
  @ValidateNested()
  @IsOptional()
  @Type(() => Localize)
  text: Localize;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => Point)
  points?: Point[];
}

export class PostQuizQuestion {
  id: string;

  @IsString()
  expId: string;

  @IsObject()
  @ValidateNested()
  @Type(() => Localize)
  text: Localize;

  @IsObject()
  @IsOptional()
  label?: {
    x: string;
    y: string;
  };

  @IsIn(['graph', 'mcq'])
  questionType: 'graph' | 'mcq';
}

class PostGraph {
  @IsString()
  questionEn: string;

  @IsString()
  questionAr: string;

  @IsOptional()
  @IsObject()
  label?: {
    x: string;
    y: string;
  };

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphAnswer)
  graphAnswers: GraphAnswer[];
}

class GraphAnswer {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Point)
  points: Point[];

  @IsBoolean()
  correct: boolean;
}

class Modes {
  @IsObject()
  viewOnlyMode: {
    enabled: boolean;
  };

  @IsObject()
  excerciseMode: {
    enabled: boolean;
  };

  @IsObject()
  virtualMode: {
    enabled: boolean;
  };

  @IsObject()
  accessibilityMode: {
    enabled: boolean;
  };

  @IsObject()
  testMode: {
    enabled: boolean;
  };
}

class Banner {
  @IsString()
  url: string;
}

export class LabScene {
  @IsString()
  id: string;

  @IsIn(['image', 'video'])
  type: 'image' | 'video';

  @IsOptional()
  @IsBoolean()
  visibility?: boolean;

  @ValidateNested({ each: true })
  @Type(() => Banner)
  media: Banner;
}

class AdsObj {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LabScene)
  labScenes?: LabScene[];
}

class Tobii {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

class VoiceCommand {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}

class AccessibilityDto {
  @IsBoolean()
  enabled: boolean;

  @ValidateNested()
  @Type(() => Tobii)
  tobii?: Tobii;

  @ValidateNested()
  @Type(() => VoiceCommand)
  voiceCommand?: VoiceCommand;
}

class Obj {
  @IsBoolean()
  interactability: boolean;

  @IsString()
  key: string;

  @IsBoolean()
  visibility: boolean;
}

export class Experiment {
  @IsString()
  id: string;

  @IsString()
  code: string;

  @IsString()
  key: string;

  @IsString()
  name: string;

  @IsIn(['draft', 'online'])
  status: 'draft' | 'online';

  @IsIn(['draft', 'online'])
  contentStatus: 'draft' | 'online';

  @IsIn(['draft', 'in-progress', 'online'])
  gameStatus: 'draft' | 'in-progress' | 'online';

  @IsString()
  ownedBy: string;

  @IsBoolean()
  disabled: boolean;

  @IsBoolean()
  enableConfigurations: boolean;

  @IsBoolean()
  impersonate: boolean;

  @IsNumber()
  timeBetweenAnswers: number;

  @IsString()
  lcdTitle: string;

  @ValidateNested()
  @Type(() => MissionStatement)
  missionStatement: MissionStatement;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Step)
  steps: Step[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Component)
  componentsKeys: Component[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Resistor)
  resistors?: Resistor[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Capacitor)
  capacitors?: Capacitor[];

  @IsObject()
  @ValidateNested()
  @Type(() => UserInput)
  userInput: UserInput;

  @IsObject()
  @ValidateNested()
  @Type(() => Survey)
  survey: Survey;

  @IsObject()
  @ValidateNested()
  @Type(() => Metadata)
  metadata: Metadata;

  @IsObject()
  @ValidateNested()
  @Type(() => TimeRef)
  timeRef: TimeRef;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InputValidation)
  inputValidation?: InputValidation[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Avatar)
  avatars?: Avatar[];

  @IsObject()
  @ValidateNested()
  @Type(() => Leaderboard)
  leaderboard: Leaderboard;

  @IsObject()
  @ValidateNested()
  @Type(() => InfoGraph)
  infograph: InfoGraph;

  @IsObject()
  @ValidateNested()
  @Type(() => PreQuiz)
  preQuiz: PreQuiz;

  @IsObject()
  modes: Modes;

  @IsOptional()
  @ValidateNested()
  @Type(() => AdsObj)
  ads?: AdsObj;

  @IsOptional()
  @ValidateNested()
  @Type(() => AccessibilityDto)
  accessibility?: AccessibilityDto;

  @IsOptional()
  @IsBoolean()
  codingSkills?: boolean;

  @IsOptional()
  @IsObject()
  programming?: any;

  @IsOptional()
  missions?: { id: string }[];

  @ValidateNested({ each: true })
  @Type(() => Obj)
  objects: Obj[];
}

export enum ProgrammingType {
  FRQ = 'frq',
  SMCQ = 'smcq',
  SCRATCH = 'scratch',
}
