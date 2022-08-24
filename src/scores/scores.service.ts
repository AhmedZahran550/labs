import { Injectable } from '@nestjs/common';
import { ExerciseDto } from 'src/exercises/dto/put-exercise.dto';
import { EXERCISESES } from 'src/exercises/exercises.service';
import { firestore } from '../firebase';
@Injectable()
export class ScoresService {
  collection = firestore.collection(EXERCISESES);

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (doc && doc.exists) {
      try {
        const excercise = {
          ...doc.data(),
          application: doc.data().application ?? doc.data().Application,
        } as ExerciseDto;

        const application = getApplicationScore(excercise);
        const technicalSkills = getTechnicalSkillsScore(excercise);
        const scientificThinking = getScientificThinking(excercise);
        const dataAnalysis = getDataAnalysis(excercise);

        return {
          technicalSkills,
          application,
          scientificThinking,
          dataAnalysis,
          total:
            (technicalSkills.percentage +
              application.percentage +
              scientificThinking.percentage +
              dataAnalysis.percentage) /
            4,
        };
      } catch (error) {
        console.error(error);
        throw error;
      }
    }
  }
}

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
      percentage: connectionScore,
      duration,
    };
  } catch (error) {
    return {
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
    const duration =
      excercise.technicalSkills.time.end - excercise.technicalSkills.time.start;
    return {
      total: excercise.technicalSkills.components.length,
      percentage: 100 - errors * 20,
      errors,
      duration,
    };
  } catch (error) {
    return {
      percentage: 0,
    };
  }
};

const getScientificThinking = (excercise: ExerciseDto) => {
  try {
    const scientificThinkingErrors =
      excercise.scientificThinking.questions.filter((c) => !c.isCorrect);

    const errors = scientificThinkingErrors.length;
    const duration =
      excercise.scientificThinking.time.end -
      excercise.scientificThinking.time.start;
    return {
      total: excercise.scientificThinking.questions.length,
      percentage: 100 - errors * 25,
      errors,
      duration,
    };
  } catch (error) {
    return {
      percentage: 0,
    };
  }
};
const getDataAnalysis = (excercise: ExerciseDto) => {
  try {
    const errors = excercise.dataAnalysis.questions.filter((c) => !c.isCorrect);
    const duration =
      excercise.dataAnalysis.time.end - excercise.dataAnalysis.time.start;
    return {
      total: excercise.dataAnalysis.questions.length,

      percentage: 100 - errors.length * 25,
      errors: errors.length,
      duration,
    };
  } catch (error) {
    return {
      percentage: 0,
    };
  }
};
