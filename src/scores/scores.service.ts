import { Injectable } from '@nestjs/common';
import { ExerciseDto } from 'src/exercises/dto/put-exercise.dto';
import { EXERCISESES } from 'src/exercises/exercises.service';
import { firestore } from '../firebase';
import {
  getApplicationScore,
  getDataAnalysisScore,
  getScientificThinkingScore,
  getTechnicalSkillsScore,
} from './score.calculator';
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

        const {
          application,
          technicalSkills,
          scientificThinking,
          dataAnalysis,
        } = getScore(excercise);

        return {
          technicalSkills,
          application,
          scientificThinking,
          dataAnalysis,
          total: {
            percentage:
              (technicalSkills.percentage +
                application.percentage +
                scientificThinking.percentage +
                dataAnalysis.percentage) /
              4,
            errors:
              (technicalSkills.errors ?? 0) +
              (application.errors ?? 0) +
              (scientificThinking.errors ?? 0) +
              (dataAnalysis.errors ?? 0),
          },
        };
      } catch (error) {
        console.error(error);
        throw error;
      }
    }
  }
}

const getScore = (excercise: ExerciseDto) => {
  const application = getApplicationScore(excercise);
  const technicalSkills = getTechnicalSkillsScore(excercise);
  const scientificThinking = getScientificThinkingScore(excercise);
  const dataAnalysis = getDataAnalysisScore(excercise);
  return { application, technicalSkills, scientificThinking, dataAnalysis };
};
