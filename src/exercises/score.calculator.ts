import { CreateExerciseDto } from './dto/create-exercise.dto';

export interface Statistics {
  percentage: number;
}

export interface ScoreSummary {
  questions: number;
  errors: number;
  duration: number;
}
export interface ScoreItem extends ScoreSummary {
  percentage: number;
}
export interface Score {
  Summary: {
    preQuiz: ScoreSummary;
    components: ScoreSummary;
    connections: ScoreSummary;
    postQuiz: ScoreSummary;
  };
  statistics: {
    technicalSkills: Statistics;
    application: Statistics;
    scientificThinking: Statistics;
    dataAnalysis: Statistics;
  };
  total: Statistics & ScoreSummary;
}

const emptyScore = {
  questions: 0,
  percentage: 0,
  errors: 0,
  duration: 0,
};
export class ScoreCalculator {
  private application: ScoreItem;
  private technicalSkills: ScoreItem;
  private dataAnalysis: ScoreItem;
  private scientificThinking: ScoreItem;
  private totalScore: ScoreItem;

  constructor(readonly exercise: CreateExerciseDto) {
    this.application = this.getApplicationScore();
    this.technicalSkills = this.getTechnicalSkillsScore();
    this.scientificThinking = this.getScientificThinkingScore();
    this.dataAnalysis = this.getDataAnalysisScore();
    this.totalScore = this.getTotalScore();
  }
  private getApplicationScore = () => {
    let score: ScoreItem;
    try {
      const application = this.exercise?.application;
      const connectionResults = application?.connections?.map((c) =>
        c.trials === 0 ? 0 : 1,
      );
      const connectionErrors = connectionResults?.reduce((a, b) => a + b, 0);
      let connectionScore = 0;
      if (connectionErrors === 0) {
        connectionScore = 100;
      } else if (connectionErrors < 3) {
        connectionScore = 90;
      } else if (connectionErrors < 5) {
        connectionScore = 75;
      } else if (connectionErrors < 7) {
        connectionScore = 50;
      }

      const duration = application?.time
        ? application?.time?.end - application?.time?.start
        : 0;

      const percentage = connectionScore < 0 ? 0 : connectionScore;

      score = {
        questions: application?.connections.length,
        errors: connectionErrors,
        percentage: percentage < 1 ? 0 : Math.floor(percentage),
        duration,
      };
    } catch (error) {
      console.error(error);
      score = {
        ...emptyScore,
        questions: this.exercise?.application?.connections?.length ?? 0,
      };
    }
    return score;
  };
  private getTechnicalSkillsScore = () => {
    let score: ScoreItem;
    try {
      const technicalSkills = this.exercise.technicalSkills;
      const components = technicalSkills?.components.filter(
        (c) => !c.isCorrect,
      );
      const errors = components.length;
      const percentage =
        (100 - errors * 20) * 0.5 + this.application.percentage * 0.5;
      const duration = technicalSkills.time.end - technicalSkills.time.start;
      score = {
        questions: technicalSkills.components.length,
        percentage: percentage < 1 ? 0 : Math.floor(percentage),
        errors,
        duration,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };

  private getScientificThinkingScore = () => {
    let score: ScoreItem;
    try {
      const scientificThinking = this.exercise.scientificThinking;
      const scientificThinkingErrors = scientificThinking.questions.filter(
        (c) => !c.isCorrect,
      );

      const errors = scientificThinkingErrors.length;
      const duration =
        scientificThinking.time.end - scientificThinking.time.start;
      const percentage = 100 - errors * 25;
      score = {
        questions: scientificThinking.questions.length,
        percentage: percentage < 0 ? 0 : Math.floor(percentage),
        errors,
        duration,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  private getDataAnalysisScore = () => {
    let score: ScoreItem;
    try {
      const dataAnalysis = this.exercise.dataAnalysis;
      const errors = dataAnalysis.questions.filter((c) => !c.isCorrect);
      const duration = dataAnalysis.time.end - dataAnalysis.time.start;
      const percentage = 100 - errors.length * 33.3;
      score = {
        questions: dataAnalysis.questions.length,
        percentage: percentage < 0 ? 0 : Math.floor(percentage),
        errors: errors.length,
        duration,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };

  private getTotalScore() {
    const questions =
      this.technicalSkills.questions +
      this.application.questions +
      this.scientificThinking.questions +
      this.dataAnalysis.questions;

    const percentage =
      (this.technicalSkills.percentage +
        this.application.percentage +
        this.scientificThinking.percentage +
        this.dataAnalysis.percentage) /
      4;
    const errors =
      this.technicalSkills.errors +
      this.application.errors +
      this.scientificThinking.errors +
      this.dataAnalysis.errors;
    const duration =
      this.technicalSkills.duration +
      this.application.duration +
      this.scientificThinking.duration +
      this.dataAnalysis.duration;

    const score: ScoreItem = {
      questions,
      percentage,
      errors,
      duration,
    };
    return score;
  }

  get score() {
    return {
      application: this.application,
      technicalSkills: this.technicalSkills,
      scientificThinking: this.scientificThinking,
      dataAnalysis: this.dataAnalysis,
      // total: this.totalScore,
    };
  }
}

// export {
//   getApplicationScore,
//   getTechnicalSkillsScore,
//   getScientificThinkingScore,
//   getDataAnalysisScore,
// };
