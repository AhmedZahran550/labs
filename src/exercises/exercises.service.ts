import { FirebaseService } from '@common/firebase.service';
import { Injectable } from '@nestjs/common';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ScoreCalculator } from './score.calculator';

export const EXERCISESES = 'exercises';
@Injectable()
export class ExercisesService extends FirebaseService<
  CreateExerciseDto,
  UpdateExerciseDto
> {
  constructor() {
    super(EXERCISESES);
  }

  async getScore(excerciseId: string) {
    const excercise = await this.findOne(excerciseId);
    const calculator = new ScoreCalculator(excercise);
    return calculator.score;
  }
}
