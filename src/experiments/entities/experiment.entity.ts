import { Resistor } from '../experiments.service';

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
    observation: PostQuiz;
    conclusion: PostQuiz;
  };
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
    assessmentMode: {
      enabled: boolean;
    };
  };

  ads: {
    labScenes: LabScene[];
  };

  accessibility?: {
    enabled: boolean;
    tobii?: {
      enabled: boolean;
    };
    voiceCommand?: {
      enabled: boolean;
    };
  };
  codingSkills?: boolean;

  programming?: any;
}

export enum ProgrammingType {
  FRQ = 'frq',
  SMCQ = 'smcq',
  SCRATCH = 'scratch',
}

export interface LabScene {
  id: string;
  type: 'image' | 'video';
  visibility?: Boolean;
  media: {
    url: string;
  };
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

export interface PostQuiz {
  questionAr: string;
  questionEn: string;
  answers: PostAnswer[];
}
export interface PostAnswer {
  en: string;
  ar: string;
  correct: boolean;
}

export interface Point {
  x: number;
  y: number;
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
