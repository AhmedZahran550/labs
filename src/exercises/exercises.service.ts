import { FirestoreService } from '@common/firestore.service';
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { ExperimentsService } from 'src/experiments/experiments.service';
import { CreateScoreDto } from 'src/scores/dto/create-score.dto';
import { ScoresService } from 'src/scores/scores.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ScoreCalculator } from './score.calculator';
import { CoursesService } from 'src/courses/courses.service';
import { differenceInMinutes } from 'date-fns';
import { MyLoggerService } from '../common/logger.service';
import { CourseLabsService } from '../courses/courseLabs.service';


export const EXERCISESES = 'exercises';
@Injectable()
export class ExercisesService extends FirestoreService<
  CreateExerciseDto,
  UpdateExerciseDto
> {
  constructor(
    private readonly scoresService: ScoresService,
    private readonly logger: MyLoggerService,
    @Inject(forwardRef(() => ExperimentsService))
    private readonly experimentsService: ExperimentsService,
    private readonly _CoursesService: CoursesService,
    private readonly _CourseLabsService: CourseLabsService,
  ) {
    super(EXERCISESES);
    this.logger.setContext('ExercisesService')
  }

  async create(createExerciseDto: Omit<CreateExerciseDto, 'id'>) {
    const newDto = await super.create(createExerciseDto);
    const calc = new ScoreCalculator(newDto) as unknown as CreateScoreDto;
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
    try {
      const calc = new ScoreCalculator(newDto) as unknown as CreateScoreDto;
      const scoreId = `${createExerciseDto.experimentId}:${
        createExerciseDto.courseId
      }:${(createExerciseDto as any)?.user?.id}`;

      const name = (await this.experimentsService.findAll()).find(
        (e) => e.id === createExerciseDto.experimentId,
      )?.name;
      const scoreDto: CreateScoreDto = {
        ...calc,
        user: createExerciseDto.user,
        course: {
          id: createExerciseDto.courseId,
        },
        lab: {
          id: createExerciseDto.experimentId,
          name,
        },
      };
      this.scoresService.set(scoreId, {
        ...scoreDto,
        sessionId: createExerciseDto.sessionId,
      } as CreateScoreDto);
    } catch (error) {
      console.error(error);
    }
    return newDto;
  }

  async update(id: string, exerciseDto: Omit<UpdateExerciseDto, 'id'>) {
    try {
      const result = await super.update(id, exerciseDto);
      const updatedDto = await super.findOne(id);
      const calc = new ScoreCalculator(updatedDto) as unknown as CreateScoreDto;
      const scoreId = `${updatedDto.experimentId}:${updatedDto.courseId}:${
        (updatedDto as any)?.user?.id
      }`;
      const scoreDto = calc;
      this.scoresService.update(scoreId, scoreDto);
      return result;
    } catch (error) {
      console.error(error);
    }
  }

  async getScore(excerciseId: string) {
    this.logger.log("sssssss") 
    const excercise = (await this.findOne(excerciseId)) as any;
    const { weights, badgePercent, disciplineTime, timeRef, scorePerTrail } =
      await this._CoursesService.findOne(excercise?.courseId);
    const Lab = await this._CourseLabsService.findOne(
      excercise?.courseId,
      excercise?.experimentId,
    );
    const disciplineBadge =
      differenceInMinutes(Lab?.startDate, excercise?.createdAt) <=
      disciplineTime * 60;

    const calculator = new ScoreCalculator(
      excercise,
      weights,
      badgePercent,
      disciplineBadge,
      timeRef,
      scorePerTrail,
    );
    return calculator.score;
  }
}
