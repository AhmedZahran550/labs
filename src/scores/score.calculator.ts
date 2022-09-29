import { ExerciseDto } from '../exercises/dto/put-exercise.dto';

const getApplicationScore = (excercise: ExerciseDto) => {
  try {
    const connectionResults = excercise.application?.connections?.map((c) =>
      c.trials === 0 ? 0 : 1,
    );
    const connectionErrors = connectionResults?.reduce((a, b) => a + b, 0);
    let connectionScore = 0;
    if (connectionErrors === 0) {
      connectionScore = 100;
    } else if (connectionErrors < 2) {
      connectionScore = 90;
    } else if (connectionErrors < 4) {
      connectionScore = 75;
    } else if (connectionErrors < 6) {
      connectionScore = 50;
    }

    const duration =
      excercise.application.time.end - excercise.application.time.start;

    return {
      total: excercise.application?.connections.length,
      errors: connectionErrors,
      percentage: connectionScore < 0 ? 0 : connectionScore,
      duration,
    };
  } catch (error) {
    return {
      total: excercise.application?.connections?.length ?? 0,
      percentage: 0,
    };
  }
};
const getTechnicalSkillsScore = (excercise: ExerciseDto) => {
  try {
    const components = excercise.technicalSkills.components.filter(
      (c) => !c.isCorrect,
    );
    const errors = components.length;
    const percentage = 100 - errors * 20;
    const duration =
      excercise.technicalSkills.time.end - excercise.technicalSkills.time.start;
    return {
      total: excercise.technicalSkills.components.length,
      percentage: percentage < 1 ? 0 : percentage,
      errors,
      duration,
    };
  } catch (error) {
    return {
      total: excercise.technicalSkills?.components?.length ?? 0,
      percentage: 0,
    };
  }
};

const getScientificThinkingScore = (excercise: ExerciseDto) => {
  try {
    const scientificThinkingErrors =
      excercise.scientificThinking.questions.filter((c) => !c.isCorrect);

    const errors = scientificThinkingErrors.length;
    const duration =
      excercise.scientificThinking.time.end -
      excercise.scientificThinking.time.start;
    const percentage = 100 - errors * 25;
    return {
      total: excercise.scientificThinking.questions.length,
      percentage: percentage < 0 ? 0 : percentage,
      errors,
      duration,
    };
  } catch (error) {
    return {
      total: excercise.scientificThinking?.questions?.length ?? 0,
      percentage: 0,
    };
  }
};
const getDataAnalysisScore = (excercise: ExerciseDto) => {
  try {
    const errors = excercise.dataAnalysis.questions.filter((c) => !c.isCorrect);
    const duration =
      excercise.dataAnalysis.time.end - excercise.dataAnalysis.time.start;
    const percentage = 100 - errors.length * 25;
    return {
      total: excercise.dataAnalysis.questions.length,
      percentage: percentage < 0 ? 0 : percentage,
      errors: errors.length,
      duration,
    };
  } catch (error) {
    return {
      total: excercise.dataAnalysis?.questions?.length ?? 0,
      percentage: 0,
    };
  }
};

export {
  getApplicationScore,
  getTechnicalSkillsScore,
  getScientificThinkingScore,
  getDataAnalysisScore,
};
