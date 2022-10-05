export class Score {
  experimentId: string;
  userId: string;
  createdAt: Date;
  finishedAt: Date;
  answer: {
    components: {
      total: number;
      errors: number;
    };
    Connections: {
      total: number;
      errors: number;
    };
    Inputs: {
      total: number;
      errors: number;
    };
    preQuiz: {
      total: number;
      errors: number;
    };
    postQuiz: {
      total: number;
      errors: number;
    };
  };

  result?: {
    background: number;
    exploration: number;
    analysis: number;
    conclusion: number;
  };
}
