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
import { CourseLabsService } from '../courses/courseLabs.service';

export const EXERCISESES = 'exercises';
@Injectable()
export class ExercisesService extends FirestoreService<
  CreateExerciseDto,
  UpdateExerciseDto
> {
  constructor(
    private readonly scoresService: ScoresService,
    @Inject(forwardRef(() => ExperimentsService))
    private readonly experimentsService: ExperimentsService,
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
    try {
      const course = await this._CoursesService.findOne(newDto?.courseId);
      const lab = await this._CourseLabsService.findOne(
        newDto?.courseId,
        newDto?.experimentId,
      );
      const calc = new ScoreCalculator(newDto, lab, course)
        .score as CreateScoreDto;
      const scoreId = `${createExerciseDto.experimentId}:${
        createExerciseDto.courseId
      }:${(createExerciseDto as any)?.user?.id}`;

      const name = (await this.experimentsService.findAll())?.find(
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
      const score = await this.scoresService.findOne(scoreId);
      const scoreHistory = score ? [...score?.scoreHistory] : [];
      scoreHistory.push({
        exerciseId: id,
        totalScore: calc?.totalScore?.percentage,
        application: calc?.application?.percentage,
        codingSkills: calc?.codingSkills?.percentage,
        dataAnalysis: calc?.dataAnalysis?.percentage,
        exploration: calc?.exploration?.percentage,
        scientificThinking: calc?.scientificThinking?.percentage,
        technicalSkills: calc?.technicalSkills?.percentage,
        timeDiscipline: calc?.timeDiscipline?.percentage,
        timeManagement: calc?.timeManagement?.percentage,
        duration: calc?.totalScore.duration,
        timeStamp: newDto.timestamp,
        mode: newDto.mode,
      });
      this.scoresService.set(scoreId, {
        ...scoreDto,
        scoreHistory,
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
      const course = await this._CoursesService.findOne(updatedDto?.courseId);
      const lab = await this._CourseLabsService.findOne(
        updatedDto?.courseId,
        updatedDto?.experimentId,
      );
      const calc = new ScoreCalculator(updatedDto, lab, course).score;
      const scoreId = `${updatedDto.experimentId}:${updatedDto.courseId}:${
        (updatedDto as any)?.user?.id
      }`;
      const scoreDto = calc;
      this.scoresService.updateScore(scoreId, scoreDto, id);
      return result;
    } catch (error) {
      console.error(error);
    }
  }

  async getScore(excerciseId: string) {
    const excercise = (await this.findOne(excerciseId)) as any;
    const course = await this._CoursesService.findOne(excercise?.courseId);
    const lab = await this._CourseLabsService.findOne(
      excercise?.courseId,
      excercise?.experimentId,
    );
    const calculator = new ScoreCalculator(excercise, lab, course);
    return calculator.score;
  }
}
