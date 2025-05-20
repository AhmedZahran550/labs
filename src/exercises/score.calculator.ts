import { CreateExerciseDto } from './dto/create-exercise.dto';
import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { differenceInMinutes } from 'date-fns';
import { CourseLabDto } from '../courses/dto/create-CourseLab.dto';
import { Course } from 'src/database/entities/course.entity';
import { CourseLab } from 'src/database/entities/courseLab.entity';
import { Exercise } from 'src/database/entities/exercise.entity';

export interface Statistics {
  percentage: number;
}

export interface ScoreItem {
  questions?: number;
  percentage: number;
  errors?: number;
  duration?: number;
  marks: number;
  weight?: number;
  showBadge?: boolean;
  achievements?: Record<string, number>;
}

const emptyScore: ScoreItem = {
  questions: 0,
  percentage: 0,
  errors: 0,
  duration: 0,
  marks: 0,
  weight: 0,
};

let BADGE__PERCENTAGE = 80;

export class ScoreCalculator {
  private application: ScoreItem;
  private technicalSkills: ScoreItem;
  private dataAnalysis: ScoreItem;
  private scientificThinking: ScoreItem;
  private exploration: ScoreItem;
  private inquiry: ScoreItem;
  private plan: ScoreItem;
  private handling: ScoreItem;
  private dataProcessing: ScoreItem;
  private reasoning: ScoreItem;
  private transfer: ScoreItem;
  private codingSkills: ScoreItem;
  private timeDiscipline: ScoreItem;
  private timeManagement: ScoreItem;
  private totalScore: ScoreItem;
  private WEIGHTS: any = {
    RESULTS_WEIGHT: 2, //2 is weight of inputs
    CONNECTIONS_WEIGHT: 4, //2 is weight of connections
    PREQUIZ_WEIGHT: 3,
    COMPONENTS_WEIGHT: 3,
    POSTQUIZ_WEIGHT: 3,
    CODING_WEIGHT: 3,
    EXPLORATION_WEIGHT: 2,
    DISCIPLINE_WEIGHT: 2,
    TIME_MANAGEMENT: 2,
    BACKGROUNDINFO_WEIGHT: 3,
    RESEARCH_WEIGHT: 1,
    EQUATION_WEIGHT: 2,
    GRAPH_ANALYSIS_WEIGHT: 3,
  };
  private TOTAL_WEIGHT: number;
  private TECHNICAL_SKILLS_WEIGHT: number;
  private APPLICATION_WEIGHT: number;
  private SCIENTIFIC_THINKING_WEIGHT: number;
  private DATA_ANALYSIS_WEIGHT: number;
  private INQUIRY_WEIGHT: number;
  private PLAN_WEIGHT: number;
  private HANDLING_WEIGHT: number;
  private REASONING_WEIGHT: number;
  private DATA_PROCESSING_WEIGHT: number;
  private TRANSFER_WEIGHT: number;
  private TOTAL_5Es_WEIGHT: number;

  // TODO add the type CourseLabs to Lab after adding the required fields
  constructor(
    private exercise: CreateExerciseDto | Exercise,
    private Lab: any,
    private course?: Course,
  ) {
    if (course?.weights) {
      !!course.weights.inputs && (this.WEIGHTS.RESULTS_WEIGHT = course.weights.inputs);
      !!course.weights.steps && (this.WEIGHTS.CONNECTIONS_WEIGHT = course.weights.steps);
      !!course.weights.prequiz && (this.WEIGHTS.PREQUIZ_WEIGHT = course.weights.prequiz);
      !!course.weights.components && (this.WEIGHTS.COMPONENTS_WEIGHT = course.weights.components);
      !!course.weights.postquiz && (this.WEIGHTS.POSTQUIZ_WEIGHT = course.weights.postquiz);
      !!course.weights.codingSkills && (this.WEIGHTS.CODING_WEIGHT = course.weights.codingSkills);
      !!course.weights.exploration && (this.WEIGHTS.EXPLORATION_WEIGHT = course.weights.exploration);
      !!course.weights.discipline && (this.WEIGHTS.DISCIPLINE_WEIGHT = course.weights.discipline);
      !!course.weights.timeManagement && (this.WEIGHTS.TIME_MANAGEMENT = course.weights.timeManagement);
      // this.WEIGHTS.BACKGROUNDINFO_WEIGHT =
      // this.WEIGHTS.RESEARCH_WEIGHT =
    }
    if (course?.badgePercent > 65) {
      BADGE__PERCENTAGE = course.badgePercent;
    }
    this.TECHNICAL_SKILLS_WEIGHT = this.WEIGHTS.CONNECTIONS_WEIGHT;
    this.APPLICATION_WEIGHT = this.WEIGHTS.RESULTS_WEIGHT;
    this.SCIENTIFIC_THINKING_WEIGHT = this.WEIGHTS.PREQUIZ_WEIGHT + this.WEIGHTS.COMPONENTS_WEIGHT;
    this.DATA_ANALYSIS_WEIGHT = this.WEIGHTS.POSTQUIZ_WEIGHT;

    this.INQUIRY_WEIGHT =
      this.WEIGHTS.BACKGROUNDINFO_WEIGHT + this.WEIGHTS.RESEARCH_WEIGHT + this.WEIGHTS.PREQUIZ_WEIGHT;

    this.PLAN_WEIGHT = 7;
    this.HANDLING_WEIGHT = 5;
    this.REASONING_WEIGHT = 1;
    this.DATA_PROCESSING_WEIGHT = 6;
    this.TRANSFER_WEIGHT = this.WEIGHTS.POSTQUIZ_WEIGHT;

    this.TOTAL_WEIGHT =
      this.WEIGHTS.RESULTS_WEIGHT +
      this.WEIGHTS.CONNECTIONS_WEIGHT +
      this.WEIGHTS.PREQUIZ_WEIGHT +
      this.WEIGHTS.COMPONENTS_WEIGHT +
      this.WEIGHTS.POSTQUIZ_WEIGHT +
      this.WEIGHTS.CODING_WEIGHT +
      this.WEIGHTS.EXPLORATION_WEIGHT +
      this.WEIGHTS.DISCIPLINE_WEIGHT +
      this.WEIGHTS.TIME_MANAGEMENT;

    this.TOTAL_5Es_WEIGHT =
      this.INQUIRY_WEIGHT +
      this.PLAN_WEIGHT +
      this.HANDLING_WEIGHT +
      this.REASONING_WEIGHT +
      this.DATA_PROCESSING_WEIGHT +
      this.TRANSFER_WEIGHT;

    this.application = this.getApplicationScore();
    this.technicalSkills = this.getTechnicalSkillsScore();
    this.scientificThinking = this.getScientificThinkingScore();
    this.dataAnalysis = this.getDataAnalysisScore();
    this.exploration = this.getExplorationScore();

    this.inquiry = this.getInquiryScore();
    this.plan = this.getPlanScore();
    this.handling = this.getHandlingScore();
    this.dataProcessing = this.getDataProcessingScore();
    this.reasoning = this.getReasoningScore();
    this.transfer = this.getTransferScore();
    this.codingSkills = this.getCodingSkillsScore();

    // should be last
    this.timeDiscipline = this.getTimeDisciplineScore();
    this.timeManagement = this.getTimeManagerScore();
    this.totalScore = this.getTotalScore();
  }

  get appVersion() {
    return this.inquiry?.questions > 0 ? 'v2' : 'v1';
  }
  ///////////////////////////////////////////////////////////////////////////////
  private getApplicationScore = () => {
    if (!this.WEIGHTS.RESULTS_WEIGHT || !this.exercise.application?.connections) {
      return {
        ...emptyScore,
        questions: 0,
      };
    }
    let score: ScoreItem;
    try {
      const connectionResults = this.exercise.application?.connections?.filter(
        (c) => c.type?.toLowerCase() === 'reading',
      );
      if (!connectionResults.length)
        return {
          ...emptyScore,
          questions: 0,
        };
      let inputsScoreCount = 0;

      const readingErrors = connectionResults?.filter((c) => c.trials > 0)?.length ?? 0;

      let inputScore = 0;
      for (const result of connectionResults) {
        if (result.trials === 0) {
          inputScore = 100;
        } else if (result.trials == 1) {
          inputScore = this.course?.scorePerTrail?.secondTrail ?? 70;
        } else if (result.trials == 2) {
          inputScore = this.course?.scorePerTrail?.thirdTrail ?? 40;
        } else {
          inputScore = 0;
        }
        inputsScoreCount += inputScore;
      }
      const duration = 0;

      //const percentage = inputsScore / connectionResults.length;
      const marks =
        inputsScoreCount > 0 ? ((inputsScoreCount / 100) * this.WEIGHTS.RESULTS_WEIGHT) / connectionResults.length : 0;
      const percentage = this.roundPercentage((marks / this.WEIGHTS.RESULTS_WEIGHT) * 100);

      score = {
        questions: connectionResults?.length ?? 0,
        errors: readingErrors,
        percentage,
        duration,
        marks,
        weight: this.APPLICATION_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
      };
    } catch (error) {
      score = {
        ...emptyScore,
        questions: 0,
      };
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getTechnicalSkillsScore = () => {
    if (!this.WEIGHTS.CONNECTIONS_WEIGHT || !this.exercise?.application?.connections?.length) {
      return {
        ...emptyScore,
        questions: 0,
      };
    }
    let score: ScoreItem;
    try {
      const connections = this.exercise?.application?.connections?.filter((c) => c.type?.toLowerCase() !== 'reading');

      const connectionErrors = connections?.filter((c) => c.trials > 0)?.length ?? 0;

      const duration = this.exercise.application?.time
        ? this.exercise.application?.time?.end - this.exercise.application?.time?.start
        : 0;

      const marks = ((connections?.length - connectionErrors) / connections?.length) * this.WEIGHTS.CONNECTIONS_WEIGHT;

      const percentage = (marks / this.WEIGHTS.CONNECTIONS_WEIGHT) * 100;

      score = {
        questions: connections?.length,
        errors: connectionErrors,
        percentage: this.roundPercentage(percentage),
        duration,
        marks,
        weight: this.TECHNICAL_SKILLS_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
      };
    } catch (error) {
      score = {
        ...emptyScore,
        questions: this.exercise?.application?.connections?.length ?? 0,
      };
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getScientificThinkingScore = () => {
    if (!this.exercise.scientificThinking?.questions || !this.exercise.technicalSkills?.components) {
      return {
        ...emptyScore,
        questions: 0,
      };
    }
    let score: ScoreItem;
    try {
      const preQuiz = this.exercise.scientificThinking.questions;
      const components = this.exercise.technicalSkills.components;

      const preQuizCorrect = preQuiz.filter((c) => c.isCorrect)?.length ?? 0;
      const preQuizPerCent = preQuizCorrect / preQuiz?.length;

      const wrongComponents = components.filter((c) => !c.isCorrect)?.length ?? 0;
      const rightComponentsCount = components.length - wrongComponents;
      const componentsPercent = rightComponentsCount / components?.length;

      const preQuizDuration = this.exercise.scientificThinking?.time
        ? this.exercise.scientificThinking?.time?.end - this.exercise.scientificThinking?.time?.start
        : 0;
      const componentsDuration = this.exercise.technicalSkills?.time
        ? this.exercise.technicalSkills?.time?.end - this.exercise.technicalSkills?.time?.start
        : 0;
      const duration = preQuizDuration + componentsDuration;

      const percentage = (0.5 * preQuizPerCent + 0.5 * componentsPercent) * 100;
      const marks = preQuizPerCent * this.WEIGHTS.PREQUIZ_WEIGHT + componentsPercent * this.WEIGHTS.COMPONENTS_WEIGHT;
      score = {
        questions: preQuiz.length + components.length,
        percentage: this.roundPercentage(percentage),
        errors: preQuiz?.length - preQuizCorrect + wrongComponents,
        duration,
        marks,
        weight: this.SCIENTIFIC_THINKING_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getDataAnalysisScore = () => {
    if (!this.WEIGHTS.POSTQUIZ_WEIGHT || !this.exercise.dataAnalysis) {
      return {
        ...emptyScore,
        questions: 0,
      };
    }
    let score: ScoreItem;
    try {
      const dataAnalysis = this.exercise.dataAnalysis;
      const postquizCorrect = dataAnalysis.questions.filter((c) => c.isCorrect)?.length ?? 0;
      const duration = dataAnalysis.time.end - dataAnalysis.time.start;
      //const percentage = 100 - errors.length * 33.3; //Getting postquiz percentage
      const marks = (postquizCorrect / dataAnalysis?.questions?.length) * this.WEIGHTS.POSTQUIZ_WEIGHT; //3 is weight of postquiz
      const percentage = (marks / this.WEIGHTS.POSTQUIZ_WEIGHT) * 100;
      score = {
        questions: dataAnalysis.questions.length,
        percentage: this.roundPercentage(percentage),
        errors: dataAnalysis.questions.length - postquizCorrect,
        duration,
        marks,
        weight: this.DATA_ANALYSIS_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getExplorationScore = () => {
    const mindUp = this.exercise.extras?.mindUp;
    if (!mindUp) return emptyScore;
    const percentage = (mindUp.opened / mindUp.total) * 100;
    try {
      const score: ScoreItem = {
        marks: (mindUp.opened / mindUp.total) * this.WEIGHTS.EXPLORATION_WEIGHT,
        errors: mindUp.total - mindUp.opened,
        questions: mindUp.total,
        percentage,
        weight: this.WEIGHTS.EXPLORATION_WEIGHT,
        showBadge: mindUp.opened === mindUp.total,
      };
      return score;
    } catch (error) {
      return emptyScore;
    }
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getInquiryScore = () => {
    let score: ScoreItem = emptyScore;

    try {
      // if (!this.exercise.research) {
      //   return score;
      // }
      const backgroundInfo = this.exercise?.backgroundInfo;

      const research = this.exercise?.research;
      const preQuiz = this.exercise?.preQuiz?.questions; //Getting Pre-quiz Questions

      const preQuizMarks = preQuiz.filter((c) => c.isCorrect === true)?.length ?? 0;

      // let BIFrqMark = 0;
      // const backgroundInfoQuestion = backgroundInfo.questions.filter((c) => c.type === 'frq');
      // if (backgroundInfoQuestion && backgroundInfoQuestion.length > 0 && backgroundInfoQuestion[0].mark) {
      //   BIFrqMark = backgroundInfoQuestion[0].mark;
      // }

      // const BIMarks =
      //   (backgroundInfo.questions.filter((c) => c.isCorrect === true && c.type !== 'frq')?.length ?? 0) + BIFrqMark;

      // let rqFrqMark = 0;
      // const RQFRQQuestion = research.questions.filter((c) => c.type === 'frq');
      // if (RQFRQQuestion && RQFRQQuestion.length > 0 && RQFRQQuestion[0].mark) {
      //   rqFrqMark = RQFRQQuestion[0].mark;
      // }

      // BACKGROUND INFO
      const biQuestions = backgroundInfo?.questions ?? [];
      const biMCQs = biQuestions.filter((q) => q.type !== 'frq');
      const biFRQ = biQuestions.find((q) => q.type === 'frq');

      const biTotalMCQs = biMCQs.length;
      const biCorrectMCQs = biMCQs.filter((q) => q.isCorrect === true)?.length ?? 0;

      const biMCQMark = biTotalMCQs > 0 ? (biCorrectMCQs / biTotalMCQs) * (this.WEIGHTS.BACKGROUNDINFO_WEIGHT ?? 0) : 0;

      const biFRQMark = biFRQ?.isCorrect === true && backgroundInfo?.marks ? backgroundInfo.marks : 0;

      const backgroundInfoMark = biMCQMark + biFRQMark;

      // RESEARCH FRQ
      const researchFrq = research?.questions?.find((q) => q.type === 'frq');
      const researchFrqMark = researchFrq?.isCorrect === true && research?.marks ? research.marks : 0;

      // TOTAL
      const duration = 0;
      const marks = preQuizMarks + backgroundInfoMark + researchFrqMark; //Each BI question has one mark, Each prequiz has one mark and research question has one mark

      const percentage = (marks / this.INQUIRY_WEIGHT) * 100; //percentage of BI from inquiry
      score = {
        questions:
          (preQuiz?.length ?? 0) + (backgroundInfo?.questions?.length ?? 0) + (research?.questions?.length ?? 0),
        percentage: this.roundPercentage(percentage),
        errors: this.INQUIRY_WEIGHT - marks,
        duration,
        marks,
        weight: this.INQUIRY_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
        achievements: {
          studyPhenomenon: backgroundInfoMark,
          explainResearch: preQuizMarks + researchFrqMark,
        },
      };
      return score;
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getPlanScore = () => {
    let score: ScoreItem;
    try {
      const measurement = this.exercise.measurement;
      const stepCluster = this.exercise.stepCluster;
      const components = this.exercise.components; //Getting Components

      const componentsCorrectAnswers = components.questions.filter((c) => c.isCorrect === true)?.length ?? 0;
      const componentsMark = (componentsCorrectAnswers / components.questions.length) * 3;

      const QQQMark = measurement.questions.filter((c) => c.isCorrect === true)?.length ?? 0;

      const SCQMark =
        ((stepCluster.questions.filter((c) => c.isCorrect === true)?.length ?? 0) / stepCluster.questions.length) * 3;

      const duration = 0;
      const marks = componentsMark + QQQMark + SCQMark; // Components have 3 marks, qq has 1 and Step cluster has 3 marks

      const percentage = (marks / this.PLAN_WEIGHT) * 100; //percentage of BI from inquiry

      score = {
        questions:
          (components?.questions?.length ?? 0) +
          (stepCluster?.questions?.length ?? 0) +
          (measurement?.questions?.length ?? 0),
        percentage: this.roundPercentage(percentage),
        errors: this.PLAN_WEIGHT - marks,
        duration,
        marks,
        weight: this.PLAN_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
        achievements: {
          proposeMethodology: QQQMark,
          selectMaterial: Math.round(componentsMark),
          outlineSteps: Math.round(SCQMark),
        },
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getHandlingScore = () => {
    let score: ScoreItem;
    try {
      const userInput = this.exercise.userInputs;

      const userInputCorrectAnswers = userInput.questions.filter((c) => c.isCorrect === true)?.length ?? 0;

      const userInputMark = (userInputCorrectAnswers / userInput.questions.length) * 3;

      const marks = userInputMark + 2; //2 is for the time

      const percentage = (marks / this.HANDLING_WEIGHT) * 100;

      score = {
        questions: userInput?.questions?.length ?? 0,
        percentage: this.roundPercentage(percentage),
        errors: this.HANDLING_WEIGHT - marks,
        duration: 0, // TODO
        marks,
        weight: this.HANDLING_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
        achievements: {
          time: 2,
          accuracy: Math.round(userInputMark),
        },
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getDataProcessingScore = () => {
    let score: ScoreItem = emptyScore;

    try {
      // if (!this.exercise.graphType) {
      //   return score;
      // }
      const graphType = this.exercise?.graphType;
      const equation = this.exercise?.equation;
      const graphAnalysis = this.exercise?.graphAnalysis;

      const GTQMark = graphType?.questions?.filter((c) => c.isCorrect === true)?.length ?? 0; //Graph Type

      const equationCorrectAnswers = equation?.questions?.filter((c) => c.isCorrect === true)?.length ?? 0;
      const EQMark = (equationCorrectAnswers / equation?.questions.length) * this.WEIGHTS.EQUATION_WEIGHT; //Equation

      // let gaFrqMark = 0;
      // const GAFRQQuestion = graphAnalaysis?.questions?.filter((c) => c.type === 'frq');

      // if (GAFRQQuestion && GAFRQQuestion.length > 0 && GAFRQQuestion[0].mark) {
      //   gaFrqMark = GAFRQQuestion[0].mark;
      // }

      // GRAPH ANALYSIS — FRQ gets 3 marks if correct
      const graphFrq = graphAnalysis?.questions?.find((q) => q.type === 'frq');
      const gaFrqMark = graphFrq?.isCorrect ? graphAnalysis.marks : 0;

      const duration = 0;
      const marks = GTQMark + EQMark + gaFrqMark; // Components have 3 marks, qq has 1 and Step cluster has 3 marks

      const percentage = (marks / this.DATA_PROCESSING_WEIGHT) * 100; //percentage of BI from inquiry

      score = {
        questions:
          (graphType?.questions?.length ?? 0) +
          (equation?.questions?.length ?? 0) +
          (graphAnalysis?.questions?.length ?? 0),
        percentage: this.roundPercentage(percentage),
        errors: this.DATA_PROCESSING_WEIGHT - marks,
        duration,
        marks,
        weight: this.DATA_PROCESSING_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
        achievements: {
          suitableVisualize: GTQMark,
          graphAnalyse: gaFrqMark,
        },
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getReasoningScore = () => {
    let score: ScoreItem;
    try {
      const hypothesis = this.exercise.hypothesis;

      // let hqFrqMark = 0;
      // const HQFRQQuestion = hypothesis.questions.filter(
      //   (c) => c.type === 'frq',
      // );
      // if (HQFRQQuestion && HQFRQQuestion.length > 0 && HQFRQQuestion[0].mark) {
      //   hqFrqMark = HQFRQQuestion[0].mark;
      // }

      // const marks = hqFrqMark; //HQ has one mark

      // const percentage = (marks / this.REASONING_WEIGHT) * 100; //percentage of HQ from Reasoning

      const duration = 0;

      // Find the first FRQ question
      const frqQuestion = hypothesis.questions.find((q) => q.type === 'frq');

      // Determine if it's correct
      const isCorrect = frqQuestion?.isCorrect === true;

      // Apply logic based on correctness
      const marks = isCorrect ? hypothesis.marks : 0;
      const percentage = (marks / this.REASONING_WEIGHT) * 100;

      score = {
        questions: hypothesis?.questions?.length ?? 0,
        percentage: this.roundPercentage(percentage),
        errors: 1 - marks,
        duration,
        marks,
        weight: this.REASONING_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
        achievements: {
          evaluateHypothesis: isCorrect ? 1 : 0,
        },
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getTransferScore = () => {
    let score: ScoreItem;
    try {
      const post = this.exercise?.postQuiz;
      const marks =
        ((post.questions.filter((c) => c.isCorrect === true)?.length ?? 0) / this.WEIGHTS.POSTQUIZ_WEIGHT) * 3;
      const duration = post.time.end - post.time.start;
      const percentage = (marks / this.WEIGHTS.POSTQUIZ_WEIGHT) * 100;
      score = {
        questions: post?.questions?.length ?? 0,
        percentage: this.roundPercentage(percentage),
        errors: this.WEIGHTS.POSTQUIZ_WEIGHT - marks,
        duration,
        marks,
        weight: this.WEIGHTS.POSTQUIZ_WEIGHT,
        showBadge: percentage >= BADGE__PERCENTAGE,
        achievements: {
          assesStudent: marks,
        },
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getCodingSkillsScore = () => {
    let score: ScoreItem = emptyScore;
    try {
      if (!this.exercise.codingSkills) {
        return score;
      }
      const coding = this.exercise.codingSkills;
      const duration = coding?.time?.end ? coding?.time?.end - coding?.time?.start : 0;
      const isCorrect = coding.questions?.filter((q) => q.isCorrect)?.length || 0;
      const marks = (isCorrect / coding.questions?.length) * this.WEIGHTS.CODING_WEIGHT || 0;
      const percentage = (isCorrect / coding.questions?.length) * 100 || 0;
      score = {
        questions: coding?.questions?.length,
        percentage: this.roundPercentage(percentage),
        duration,
        marks,
        showBadge: percentage >= BADGE__PERCENTAGE,
        weight: this.WEIGHTS.CODING_WEIGHT,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////
  private getTimeManagerScore = () => {
    let score: ScoreItem;
    try {
      let TimePercentage = 25;
      let estimatedTime: number;

      // Check if timeRef object exists in lab
      if (this.Lab?.timeRef) {
        // Get the appropriate estimated time based on the exercise mode
        switch (this.exercise.mode) {
          case 'exercise':
            estimatedTime = this.Lab?.timeRef.excerciseMode?.estimatedTime;
            break;
          case 'Virtual':
            estimatedTime = this.Lab?.timeRef.virtualMode?.estimatedTime;
            break;
          case 'test':
            estimatedTime = this.Lab?.timeRef.testMode?.estimatedTime;
            break;
          default:
            estimatedTime = this.Lab?.metadata?.timeRef?.estimatedTimeInMinutes ?? 15;
        }
      } else {
        estimatedTime = this.Lab?.metadata?.timeRef?.estimatedTimeInMinutes ?? 15;
      }

      const duration =
        (this.technicalSkills.duration +
          this.application.duration +
          this.scientificThinking.duration +
          this.dataAnalysis.duration) /
        60;

      switch (true) {
        case duration <= estimatedTime:
          TimePercentage = 100;
          break;
        case duration <= estimatedTime * 1.3:
          TimePercentage = 100 - (this.course?.timeRef?.timeManagementDrops?.firstDrop ?? 30);
          break;
        case duration <= estimatedTime * 1.6:
          TimePercentage = 100 - (this.course?.timeRef?.timeManagementDrops?.secondDrop ?? 60);
          break;
        case duration <= estimatedTime * 1.9:
          TimePercentage = 100 - (this.course?.timeRef?.timeManagementDrops?.thirdDrop ?? 80);
          break;
      }
      const marks = (TimePercentage / 100) * this.WEIGHTS.TIME_MANAGEMENT;
      const percentage =
        (0.3 * this.exploration.marks) / this.WEIGHTS.EXPLORATION_WEIGHT + (0.7 * marks) / this.WEIGHTS.TIME_MANAGEMENT;
      score = {
        marks,
        percentage: this.roundPercentage(percentage * 100),
        showBadge: percentage * 100 >= BADGE__PERCENTAGE,
        duration: duration * 60,
        weight: this.WEIGHTS.TIME_MANAGEMENT,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };

  ///////////////////////////////////////////////////////////////////////////////
  private getTimeDisciplineScore = () => {
    let score: ScoreItem;
    try {
      let percentage = 10;
      const delayTime = differenceInMinutes(
        (this.exercise as any).createdAt ?? (this.exercise as any).timestamp.toDate(),
        this.Lab?.startDate,
      );
      const LabTime = differenceInMinutes(this.Lab?.endDate, this.Lab?.startDate) + 1;
      if (delayTime <= LabTime * 0.3) {
        percentage = 100 - (this.course?.timeRef?.timeDisciplineDrops?.firstDrop ?? 0);
      } else if (delayTime <= LabTime * 0.6) {
        percentage = 100 - (this.course?.timeRef?.timeDisciplineDrops?.secondDrop ?? 30);
      } else if (delayTime <= LabTime * 0.9) {
        percentage = 100 - (this.course?.timeRef?.timeDisciplineDrops?.thirdDrop ?? 60);
      }
      score = {
        marks: (percentage / 100) * this.WEIGHTS.DISCIPLINE_WEIGHT,
        percentage: this.roundPercentage(percentage),
        showBadge: percentage >= BADGE__PERCENTAGE,
        weight: this.WEIGHTS.DISCIPLINE_WEIGHT,
      };
    } catch (error) {
      return emptyScore;
    }
    return score;
  };
  ///////////////////////////////////////////////////////////////////////////////

  private getTotalScore() {
    if (this.appVersion === 'v2') {
      return this.get5EsTotalScore();
    }
    try {
      const questions =
        this.technicalSkills.questions +
        this.application.questions +
        this.scientificThinking.questions +
        this.dataAnalysis.questions;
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
        this.codingSkills?.marks +
        this.exploration?.marks +
        this.timeDiscipline?.marks +
        this.timeManagement?.marks +
        this.technicalSkills?.marks +
        this.application?.marks +
        this.scientificThinking?.marks +
        this.dataAnalysis?.marks;
      if (this.exercise.closeMode === 'finish') {
        this.TOTAL_WEIGHT =
          this.codingSkills?.weight +
          this.exploration?.weight +
          this.timeDiscipline?.weight +
          this.timeManagement?.weight +
          this.technicalSkills?.weight +
          this.application?.weight +
          this.scientificThinking?.weight +
          this.dataAnalysis?.weight;
      }
      const percentage = (marks / this.TOTAL_WEIGHT) * 100;

      const score: ScoreItem = {
        questions,
        percentage: this.roundPercentage(percentage),
        errors,
        duration,
        marks,
        weight: this.TOTAL_WEIGHT,
      };
      return score;
    } catch (error) {
      console.error(error);
      return emptyScore;
    }
  }
  private get5EsTotalScore() {
    const questions =
      this.inquiry?.questions +
      this.handling?.questions +
      this.plan?.questions +
      this.reasoning?.questions +
      this.dataProcessing?.questions +
      this.transfer?.questions;

    const marks =
      this.inquiry.marks +
      this.handling.marks +
      this.plan.marks +
      this.reasoning.marks +
      this.dataProcessing.marks +
      this.transfer.marks;
    const percentage = (marks / this.TOTAL_5Es_WEIGHT) * 100;
    const errors =
      this.inquiry.errors +
      this.handling.errors +
      this.plan.errors +
      this.reasoning.errors +
      this.dataProcessing.errors +
      this.transfer.errors;
    const duration =
      this.inquiry.duration +
      this.handling.duration +
      this.reasoning.duration +
      this.plan.duration +
      this.dataProcessing.duration +
      this.transfer.duration;

    const score: ScoreItem = {
      questions,
      percentage: this.roundPercentage(percentage),
      errors,
      duration,
      marks,
      weight: this.TOTAL_5Es_WEIGHT,
    };
    return score;
  }

  get score() {
    const score: any = {
      application: this.application,
      technicalSkills: this.technicalSkills,
      scientificThinking: this.scientificThinking,
      dataAnalysis: this.dataAnalysis,
      exploration: this.exploration,
      codingSkills: this.codingSkills,
      timeDiscipline: this.timeDiscipline,
      timeManagement: this.timeManagement,
      totalScore: this.totalScore,
    };
    !!this.inquiry && (score.inquiry = this.inquiry);
    !!this.plan && (score.plan = this.plan);
    !!this.handling && (score.handling = this.handling);
    !!this.dataProcessing && (score.dataProcessing = this.dataProcessing);
    !!this.reasoning && (score.reasoning = this.reasoning);
    !!this.transfer && (score.transfer = this.transfer);

    if (this.totalScore.percentage >= 80) {
      score.rank = Rank.PROFESSOR;
    } else if (this.totalScore.percentage >= 60) {
      score.rank = Rank.SENIOR;
    } else if (this.totalScore.percentage >= 40) {
      score.rank = Rank.JUNIOR;
    } else if (this.totalScore.percentage >= 20) {
      score.rank = Rank.SOPHOMORE;
    } else {
      score.rank = Rank.FRESHMAN;
    }
    const criterias: any = getAchivementsCriterias(score);
    score.achievements = {
      criterias,
    };
    return score;
  }

  roundPercentage(percentage: number) {
    return percentage < 0 ? 0 : percentage > 100 ? 100 : this.round(percentage, 2);
  }

  round(num: number, decimalPlaces = 0) {
    num = Math.round((num + 'e' + decimalPlaces) as unknown as number);
    return Number(num + 'e' + -decimalPlaces);
  }
}

// debe
function getAchivementsCriterias(score: any) {
  const criterias: any = [];

  const inquiryAchievements = score.inquiry.achievements;
  const planAchievements = score.plan.achievements;
  const handlingAchievements = score.handling.achievements;
  const dataProcessingAchievements = score.dataProcessing.achievements;
  const reasoningAchievements = score.reasoning.achievements;
  const transferAchievements = score.transfer.achievements;

  criterias.push({
    id: 'inquiry',
    subCriterias: [
      {
        id: 'studyPhenomenon',
        mark: inquiryAchievements?.studyPhenomenon ?? 0,
      },
      {
        id: 'explainResearch',
        mark: inquiryAchievements?.explainResearch ?? 0,
      },
    ],
  });
  criterias.push({
    id: 'plan',
    subCriterias: [
      {
        id: 'proposeMethodology',
        mark: planAchievements?.proposeMethodology ?? 0,
      },
      {
        id: 'selectMaterial',
        mark: planAchievements?.selectMaterial ?? 0,
      },
      {
        id: 'outlineSteps',
        mark: planAchievements?.outlineSteps ?? 0,
      },
    ],
  });
  criterias.push({
    id: 'handling',
    subCriterias: [
      {
        id: 'time',
        mark: handlingAchievements?.time ?? 0,
      },
      {
        id: 'accuracy',
        mark: handlingAchievements?.accuracy ?? 0,
      },
    ],
  });
  criterias.push({
    id: 'dataProcessing',
    subCriterias: [
      {
        id: 'suitableVisualize',
        mark: dataProcessingAchievements?.suitableVisualize ?? 0,
      },
      {
        id: 'graphAnalysis',
        mark: dataProcessingAchievements?.graphAnalysis ?? 0,
      },
    ],
  });
  criterias.push({
    id: 'reasoning',
    subCriterias: [
      {
        id: 'evaluateHypothesis',
        mark: reasoningAchievements?.evaluateHypothesis ?? 0,
      },
    ],
  });
  criterias.push({
    id: 'trasnfer',
    subCriterias: [
      {
        id: 'assesStudent',
        mark: transferAchievements?.assesStudent ?? 0,
      },
    ],
  });
  return criterias;
}

enum Rank {
  'JUNIOR' = 'Junior scientist',
  'SENIOR' = 'Senior scientist',
  'SOPHOMORE' = 'Sophomore scientist',
  'FRESHMAN' = 'Freshman scientist',
  'PROFESSOR' = 'Professor scientist',
}
