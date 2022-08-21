import { Injectable } from '@nestjs/common';
import { ExerciseDto } from 'src/exercises/dto/put-exercise.dto';
import { EXERCISESES } from 'src/exercises/exercises.service';
import { firestore } from '../firebase';
import { CreateScoreDto } from './dto/create-score.dto';
import { UpdateScoreDto } from './dto/update-score.dto';
@Injectable()
export class ScoresService {
  collection = firestore.collection(EXERCISESES);

  create(createScoreDto: CreateScoreDto) {
    return 'This action adds a new score';
  }

  findAll() {
    return `This action returns all scores`;
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (doc && doc.exists) {
      try {
        const excercise = doc.data() as ExerciseDto;
        const applicationScore = getApplicationScore(excercise);
        const technicalSkills = getTechnicalSkillsScore(excercise);
        return {
          technicalSkills: {
            percentage: 90,
          },
          application: applicationScore,
          scientificThinking: {
            percentage: 90,
          },
          dataAnalysis: {
            percentage: 90,
          },
        };
      } catch (error) {
        console.error(error, doc.data());
      }
    }
  }

  update(id: number, updateScoreDto: UpdateScoreDto) {
    return `This action updates a #${id} score`;
  }

  remove(id: number) {
    return `This action removes a #${id} score`;
  }
}

const getApplicationScore = (excercise: ExerciseDto) => {
  const connectionResults = excercise.application.connections.map((c) =>
    c.trials === 0 ? 0 : 1,
  );
  excercise.Application;
  const connectionErrors = connectionResults.reduce((a, b) => a + b, 0);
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

  return {
    errors: connectionErrors,
    percentage: connectionScore,
  };
};
const getTechnicalSkillsScore = (excercise: ExerciseDto) => {
  const connectionResults = excercise.technicalSkills.components.map((c) => c);

  // const connectionErrors = connectionResults.reduce((a, b) => a + b, 0);
  // let connectionScore = 0;
  // if (connectionErrors === 0) {
  //   connectionScore = 100;
  // } else if (connectionErrors < 2) {
  //   connectionScore = 90;
  // } else if (connectionErrors < 4) {
  //   connectionScore = 75;
  // } else if (connectionErrors < 6) {
  //   connectionScore = 50;
  // }

  return {
    errors: 0,
    percentage: 0,
  };
};
