import { FirestoreService } from '@common/firestore.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateScoreDto, ScoreHistory } from 'src/scores/dto/create-score.dto';
import { ScoresService } from 'src/scores/scores.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ScoreCalculator } from './score.calculator';
import { CoursesService } from 'src/courses/courses.service';
import { CourseLabsService } from '../courses/courseLabs.service';

export const EXERCISESES = 'exercises';
@Injectable()
export class ExercisesService extends FirestoreService<
  CreateExerciseDto,
  UpdateExerciseDto
> {
  constructor(
    private readonly scoresService: ScoresService,
    private readonly _CoursesService: CoursesService,
    private readonly _CourseLabsService: CourseLabsService,
  ) {
    super(EXERCISESES);
  }

  async create(createExerciseDto: Omit<CreateExerciseDto, 'id'>) {
    const newDto = await super.create(createExerciseDto);
    const course = await this._CoursesService.findOne(newDto?.courseId);
    const lab = await this._CourseLabsService.findOne(
      newDto?.courseId,
      newDto?.experimentId,
    );
    const calc = new ScoreCalculator(newDto, lab, course).score;
    try {
      const scoreId = `${createExerciseDto.courseId}:${
        createExerciseDto.experimentId
      }:${(createExerciseDto as any)?.user?.id}`;
      this.scoresService.set(scoreId, calc);
    } catch (error) {
      console.error(error);
    }
    return newDto;
  }

  async set(id: string, createExerciseDto: Omit<CreateExerciseDto, 'id'>) {
    const newDto = await super.set(id, createExerciseDto);
    const scoreId = `${createExerciseDto.experimentId}:${
      createExerciseDto.courseId
    }:${(createExerciseDto as any)?.user?.id}`;
    try {
      const [course, lab] = await Promise.all([
        this._CoursesService.findOne(newDto?.courseId),
        this._CourseLabsService.findOne(newDto?.courseId, newDto?.experimentId),
      ]);
      const score = await this.scoresService.findOne(scoreId);
      const calc = new ScoreCalculator(newDto, lab, course)
        .score as CreateScoreDto;

      const scoreDto: CreateScoreDto = {
        ...calc,
        user: createExerciseDto.user,
        course: {
          id: createExerciseDto.courseId,
        },
        lab: {
          id: createExerciseDto.experimentId,
          name: lab?.name,
        },
      };
      if (score) {
        this.scoresService.updateScore(scoreDto, calc, score);
      } else {
        this.scoresService.setScore(
          scoreId,
          {
            ...scoreDto,
            sessionId: createExerciseDto.sessionId,
          } as CreateScoreDto,
          { ...calc, timestamp: (newDto as any).timestamp },
        );
      }
    } catch (error) {
      console.error(error);
    }
    return newDto;
  }

  async update(id: string, exerciseDto: Omit<UpdateExerciseDto, 'id'>) {
    try {
      const result = await super.update(id, exerciseDto);
      const updatedDto = await super.findOne(id);
      const [course, lab] = await Promise.all([
        await this._CoursesService.findOne(updatedDto?.courseId),
        await this._CourseLabsService.findOne(
          updatedDto?.courseId,
          updatedDto?.experimentId,
        ),
      ]);
      const calc = new ScoreCalculator(updatedDto, lab, course).score;
      const scoreId = `${updatedDto.experimentId}:${updatedDto.courseId}:${(
        updatedDto as any
      )?.user?.id}`;
      const scoreDto = calc;
      const score = await this.scoresService.findOne(scoreId);

      this.scoresService.updateScore(scoreDto, calc, score);
      return result;
    } catch (error) {
      console.error(error);
    }
  }

  async getScore(excerciseId: string) {
    const excercise = await this.findOne(excerciseId);
    const lab =
      excercise &&
      (await this._CourseLabsService.findOne(
        excercise?.courseId,
        excercise?.experimentId,
      ));
    if (excercise && lab) {
      const course = await this._CoursesService.findOne(excercise?.courseId);
      const calculator = new ScoreCalculator(excercise, lab, course);
      return calculator.score;
    } else throw new NotFoundException("ٌResources Not Found");
  }
}
