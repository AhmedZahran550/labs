import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNumber, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Resistor } from '../experiments.service';

export class Banner {
  @IsString()
  url: string;
}
export class LabScene {
  @IsString()
  id: string;
  @IsString()
  type: 'image' | 'video';
  @IsOptional()
  @IsBoolean()
  visibility: Boolean;
  @ValidateNested({ each: true })
  @Type(() => Banner)
  media: Banner;
}

export class AdsObj {
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => LabScene)
  labScenes: LabScene[];
}

class Tobii {
  @IsBoolean()
  @IsOptional()
  enabled?: boolean;
}

class VoiceCommand {
  @IsBoolean()
  @IsOptional()
  enabled?: boolean;
}

export class AccessibilityDto {
  @IsBoolean()
  enabled: boolean;

  @ValidateNested()
  @Type(() => Tobii)
  tobii?: Tobii;

  @ValidateNested()
  @Type(() => VoiceCommand)
  voiceCommand?: VoiceCommand;
}
export class Point {
  @IsNumber()
  X: number;
  @IsNumber()
  Y: number;
}
export class Localize {
  @IsString()
  @IsOptional()
  ar?: string;
  @IsString()
  @IsOptional()
  en?: string;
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
  @ValidateNested()
  @Type(() => Point)
  points?: Point[];
}
export class PostQuizQuestion {
  @IsString()
  @IsOptional()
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
  @IsObject()
  @IsOptional()
  user?: {
    id: string;
  };
  @IsString()
  questionType: 'graph' | 'mcq';
  @IsArray()
  @ValidateNested()
  @Type(() => PostAnswer)
  answers: PostAnswer[];
}

export class Experiment {
  id: string;
  code: string;
  key: string;
  name: string;
  status: 'draft' | 'online';
  contentStatus: 'draft' | 'online';
  gameStatus: 'draft' | 'in-progress' | 'online';
  ownedBy: string;
  disabled: boolean;
  timeBetweenAnswers: number;
  lcdTitle: string;
  missionStatement: {
    en: string;
    ar: string;
  };
  steps: Step[];
  componentsKeys: Component[];

  resistors?: Resistor[];
  capacitors?: { name: string; value: number }[];

  userInput: {
    readings: [
      {
        maxValue: number[];
        minValue: number[];
        lcd?: {
          line1: string;
          line2?: string;
        };
      },
    ];
  };

  survey: {
    id: string;
  };

  metadata: {
    inputValidation?: [
      {
        type: 'number' | 'equation';
        maxValue: number | string;
        minValue: number | string;
        defaultValue?: number | string;
      },
    ];
    resistors?: {
      totalNumber: number;
      type: 'random' | 'fixed';
      items?: [
        {
          id: string;
        },
      ];
    };
    capacitors?: {
      totalNumber: number;
      type: 'random' | 'fixed';
      items?: [
        {
          id: string;
        },
      ];
    };
    timeRef?: {
      estimatedTimeInMinutes: number;
    };
  };

  timeRef: {
    testMode: {
      estimatedTime: number;
    };
    excerciseMode: {
      estimatedTime: number;
    };
    virtualMode: {
      estimatedTime: number;
    };
  };

  inputValidation?: [
    //outside metadata
    {
      type: 'number' | 'equation';
      maxValue: number | string;
      minValue: number | string;
      defaultValue?: number | string;
    },
  ];

  @IsArray()
  avatars: {
    id: string;
    name: string;
    enabled: boolean;
  }[];

  leaderboard: {
    enabled: boolean;
    modes: LeaderboardMode[];
    levels: LeaderboardLevel[];
  };

  infograph: {
    controlled: InfoGraph[];
    dependent: InfoGraph[];
    independent: InfoGraph[];
  };
  preQuiz: {
    preQuizQuestions: Question[];
  };
  postQuiz: {
    graph: PostGraph;
    observation: PostQuizQuestion;
    conclusion: PostQuizQuestion;
  };
  @IsObject()
  modes: {
    viewOnlyMode: {
      enabled: boolean;
    };
    excerciseMode: {
      enabled: boolean;
    };
    virtualMode: {
      enabled: boolean;
    };
    accessibilityMode: {
      enabled: boolean;
    };
    testMode: {
      enabled: boolean;
    };
  };
  @ValidateNested({ each: true })
  @Type(() => AdsObj)
  ads?: AdsObj;
  @ValidateNested({ each: true })
  @Type(() => AccessibilityDto)
  accessibility?: AccessibilityDto;

  codingSkills?: boolean;
  @IsObject()
  programming?: any;
}

export enum ProgrammingType {
  FRQ = 'frq',
  SMCQ = 'smcq',
  SCRATCH = 'scratch',
}

export interface PostGraph {
  questionEn: string;
  questionAr: string;
  label?: {
    x: string;
    y: string;
  };
  graphAnswers: {
    points: Point[];
    correct: boolean;
  }[];
}
export interface Component {
  key: string;
  correct: boolean;
}

export interface Question {
  id: string;
  isMultipleAnswers: boolean;
  answers: Answer[];
  questionEn: string;
  questionAr: string;
}
interface Answer {
  en: string;
  ar: string;
  correct: boolean;
}

export interface Graph {
  points: Point[];
}
export interface Step {
  id: string;
  // name: string;
  summaryEn: string;
  summaryAr: string;
  details: {
    en: string;
    ar: string;
    graph?: Graph;
  }[];
  avatarHints?: [
    {
      en: string;
      ar: string;
      duration?: number;
    },
  ];
  narration?: {
    enUrl: string;
    arUrl: string;
  };
}

export interface InfoGraph {
  textEn: string;
  textAr: string;
}

export class LeaderboardMode {
  @IsString()
  mode: string;
}

export class LeaderboardLevel {
  @IsString()
  level: string;
}
