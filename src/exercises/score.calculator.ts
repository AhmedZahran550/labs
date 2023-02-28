import { CreateExerciseDto } from './dto/create-exercise.dto';

export interface Statistics {
  percentage: number;
}

export interface ScoreItem {
  questions: number;
  percentage: number;
  errors?: number;
  duration?: number;
  marks: number;
  weight?: number;
  showBadge?: boolean;
}
export interface Score {
  Summary: {
    preQuiz: ScoreItem;
    components: ScoreItem;
    connections: ScoreItem;
    postQuiz: ScoreItem;
  };
  statistics: {
    technicalSkills: Statistics;
    application: Statistics;
    scientificThinking: Statistics;
    dataAnalysis: Statistics;
  };
  total: Statistics & ScoreItem;
}

const emptyScore: ScoreItem = {
  questions: 0,
  percentage: 0,
  errors: 0,
  duration: 0,
  marks: 0,
  weight: 0,
};

const RESULTS_WEIGHT = 2; //2 is weight of inputs
//2 is weight of inputs
const CONNECTIONS_WEIGHT = 4; //2 is weight of connections
const PREQUIZ_WEIGHT = 3;
const COMPONENTS_WEIGHT = 3;
const POSTQUIZ_WEIGHT = 3;

const TECHNICAL_SKILLS_WEIGHT = CONNECTIONS_WEIGHT;
const APPLICATION_WEIGHT = RESULTS_WEIGHT;
const SCIENTIFIC_THINKING_WEIGHT = PREQUIZ_WEIGHT + COMPONENTS_WEIGHT;
const DATA_ANALYSIS_WEIGHT = POSTQUIZ_WEIGHT;

const TOTAL_WEIGHT =
  TECHNICAL_SKILLS_WEIGHT +
  APPLICATION_WEIGHT +
  SCIENTIFIC_THINKING_WEIGHT +
  DATA_ANALYSIS_WEIGHT;

const BADGE__PERCENTAGE = 100;
export class ScoreCalculator {
  private application: ScoreItem;
  private technicalSkills: ScoreItem;
  private dataAnalysis: ScoreItem;
  private scientificThinking: ScoreItem;
  private exploration: ScoreItem;
  private totalScore: ScoreItem;

  constructor(readonly exercise: CreateExerciseDto) {
    this.application = this.getApplicationScore();
    this.technicalSkills = this.getTechnicalSkillsScore();
    this.scientificThinking = this.getScientificThinkingScore();
    this.dataAnalysis = this.getDataAnalysisScore();
    this.exploration = this.getExplorationScore();
    this.totalScore = this.getTotalScore();
  }
  ///////////////////////////////////////////////////////////////////////////////
  private getApplicationScore = () => {
    let score: ScoreItem;
    try {
      const connectionResults = this.exercise.application?.connections?.filter(
        (c) => c.type?.toLowerCase() === 'reading',
      );
      let inputsScoreCount = 0;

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
        inputsScoreCount += inputScore;
      }
      const duration = 0;

      //const percentage = inputsScore / connectionResults.length;
      const marks =
        inputsScoreCount > 0
          ? ((inputsScoreCount / 100) * RESULTS_WEIGHT) /
            connectionResults.length
          : 0;
      const percentage = this.roundPercentage((marks / RESULTS_WEIGHT) * 100);

      score = {
        questions: connectionResults?.length ?? 0,
        errors: readingErrors,
        percentage,
        duration,
        marks,
        weight: APPLICATION_WEIGHT,
        showBadge: percentage === BADGE__PERCENTAGE,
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
  ///////////////////////////////////////////////////////////////////////////////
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

      const marks =
        ((connections.length - connectionErrors) / connections.length) *
        CONNECTIONS_WEIGHT;

      const percentage = (marks / CONNECTIONS_WEIGHT) * 100;

      score = {
        questions: connections.length,
        errors: connectionErrors,
        percentage: this.roundPercentage(percentage),
        duration,
        marks,
        weight: TECHNICAL_SKILLS_WEIGHT,
        showBadge: percentage === BADGE__PERCENTAGE,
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
      const marks =
        PREQUIZ_WEIGHT -
        preQuizErrorsCount * 1 +
        (rightComponentsCount / (rightComponentsCount + wrongComponents)) *
          COMPONENTS_WEIGHT; //3 and 3 are weights for prequiz and components

      const percentage = (marks / SCIENTIFIC_THINKING_WEIGHT) * 100; //6 is total weight

      score = {
        questions: preQuiz.length + components.length,
        percentage: this.roundPercentage(percentage),
        errors,
        duration,
        marks,
        weight: SCIENTIFIC_THINKING_WEIGHT,
        showBadge: percentage === BADGE__PERCENTAGE,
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
      //const percentage = 100 - errors.length * 33.3; //Getting postquiz percentage
      const marks = POSTQUIZ_WEIGHT - errors.length; //3 is weight of postquiz
      const percentage = (marks / POSTQUIZ_WEIGHT) * 100;
      score = {
        questions: dataAnalysis.questions.length,
        percentage: this.roundPercentage(percentage),
        errors: errors.length,
        duration,
        marks,
        weight: DATA_ANALYSIS_WEIGHT,
        showBadge: percentage === BADGE__PERCENTAGE,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getExplorationScore = () => {
    const mindUp = this.exercise.extras?.mindUp;
    if (!mindUp) return;
    const percentage = (mindUp.opened / mindUp.total) * 100;
    try {
      const score: ScoreItem = {
        marks: mindUp.opened,
        questions: mindUp.total,
        percentage,
        showBadge: percentage === BADGE__PERCENTAGE,
      };
      return score;
    } catch (error) {
      return emptyScore;
    }
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getTotalScore() {
    const questions =
      this.technicalSkills.questions +
      this.application.questions +
      this.scientificThinking.questions +
      this.dataAnalysis.questions;

    const percentage =
      (TECHNICAL_SKILLS_WEIGHT / TOTAL_WEIGHT) *
        this.technicalSkills.percentage +
      (APPLICATION_WEIGHT / TOTAL_WEIGHT) * this.application.percentage +
      (SCIENTIFIC_THINKING_WEIGHT / TOTAL_WEIGHT) *
        this.scientificThinking.percentage +
      (DATA_ANALYSIS_WEIGHT / TOTAL_WEIGHT) * this.dataAnalysis.percentage;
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
    const marks =
      this.technicalSkills.marks +
      this.application.marks +
      this.scientificThinking.marks +
      this.dataAnalysis.marks;

    const score: ScoreItem = {
      questions,
      percentage: this.roundPercentage(percentage),
      errors,
      duration,
      marks,
      weight: TOTAL_WEIGHT,
    };
    return score;
  }

  get score() {
    return {
      application: this.application,
      technicalSkills: this.technicalSkills,
      scientificThinking: this.scientificThinking,
      dataAnalysis: this.dataAnalysis,
      exploration: this.exploration,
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
