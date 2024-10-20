import { LabSubject, LabType, Status } from 'src/database/entities/lab.entity';

export class CreateExperimentDto {
  id: string;
  code: string;
  subject: LabSubject;
  type: LabType;
  app: string;
  key: string;
  name: string;
  learningSystem: LearningSystem[];
  status: 'draft' | 'online';
  contentStatus: Status;
  gameStatus: Status;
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

  resistors?: [
    {
      id: string;
      name?: string;
    },
  ];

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

  metadata: {
    inputValidation?: [
      {
        type: 'number' | 'equation';
        maxValue: number | string;
        minValue: number | string;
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
    timeRef?: {
      estimatedTime: number;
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
    },
  ];

  avatars: Avatar[];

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
    testMode: {
      enabled: boolean;
    };
  };

  ads: {
    labScene: LabScene[];
  };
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
  order: number;
  id: string;
  // name: string;
  summaryEn: string;
  summaryAr: string;
  summary?: {
    text: {
      en: string;
      ar: string;
    };
  };
  modes: {
    test: any;
  };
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

export class Avatar {
  id: string;
  name: string;
  enabled: boolean;
}

export class LearningSystem {
  grading: [
    {
      name: string;
      grades: string[];
    },
  ];
  name: string;
}
