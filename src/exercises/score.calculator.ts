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
      const connectionResults = this.exercise.application?.connections?.filter(
        (c) => c.type?.toLowerCase() === 'reading',
      );
      let inputsScore = 0;

      const readingErrors =
        connectionResults?.filter((c) => c.trials > 0)?.length ?? 0;

      let inputScore = 0;
      for (const result of connectionResults) {
        if (result.trials === 0) {
          inputScore = 100;
        } else if (result.trials == 1) {
          inputScore = 70;
        } else if (result.trials == 2) {
          inputScore = 40;
        } else {
          inputScore = 0;
        }
        inputsScore += inputScore;
      }
      const duration = 0;

      const percentage = inputsScore / connectionResults.length;

      score = {
        questions: connectionResults?.length ?? 0,
        errors: readingErrors,
        percentage: this.roundPercentage(percentage),
        duration,
      };
    } catch (error) {
      console.error(error);
      score = {
        ...emptyScore,
        questions: 0,
      };
    }
    return score;
  };

  private getTechnicalSkillsScore = () => {
    let score: ScoreItem;
    try {
      const connections = this.exercise?.application.connections?.filter(
        (c) => c.type?.toLowerCase() !== 'reading',
      );

      const connectionErrors =
        connections?.filter((c) => c.trials > 0)?.length ?? 0;

      const duration = this.exercise.application?.time
        ? this.exercise.application?.time?.end -
          this.exercise.application?.time?.start
        : 0;

      const percentage =
        ((((connections.length - connectionErrors) / connections.length) * 4) /
          4) *
        100; //Getting steps percentage

      score = {
        questions: connections.length,
        errors: connectionErrors,
        percentage: this.roundPercentage(percentage),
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
  ///////////////////////////////////////////////////////////////////////////////
  private getScientificThinkingScore = () => {
    let score: ScoreItem;
    try {
      const preQuiz = this.exercise.scientificThinking.questions;
      const components = this.exercise.technicalSkills.components;

      const preQuizErrors = preQuiz.filter((c) => !c.isCorrect);
      const preQuizErrorsCount =
        preQuiz.filter((c) => !c.isCorrect)?.length ?? 0;

      const wrongComponents = components.filter((c) => !c.isCorrect)?.length;
      const rightComponentsCount = components.length - wrongComponents;

      const errors = preQuizErrors.length + wrongComponents;

      const duration = 0;

      const percentage =
        50 -
        preQuizErrorsCount * 16.67 +
        (rightComponentsCount / (rightComponentsCount + wrongComponents)) * 50;
      score = {
        questions: preQuiz.length + components.length,
        percentage: this.roundPercentage(percentage),
        errors,
        duration,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getDataAnalysisScore = () => {
    let score: ScoreItem;
    try {
      const dataAnalysis = this.exercise.dataAnalysis;
      const errors = dataAnalysis.questions.filter((c) => !c.isCorrect);
      const duration = dataAnalysis.time.end - dataAnalysis.time.start;
      const percentage = 100 - errors.length * 33.3; //Getting postquiz percentage

      score = {
        questions: dataAnalysis.questions.length,
        percentage: this.roundPercentage(percentage),
        errors: errors.length,
        duration,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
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
      percentage: this.roundPercentage(percentage),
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
      total: this.totalScore,
    };
  }

  roundPercentage(percentage: number) {
    return percentage < 0
      ? 0
      : percentage > 100
      ? 100
      : this.round(percentage, 2);
  }

  round(num: number, decimalPlaces = 0) {
    num = Math.round((num + 'e' + decimalPlaces) as unknown as number);
    return Number(num + 'e' + -decimalPlaces);
  }
}

// export {
//   getApplicationScore,
//   getTechnicalSkillsScore,
//   getScientificThinkingScore,
//   getDataAnalysisScore,
// };
