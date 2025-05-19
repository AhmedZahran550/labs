import { FirestoreService } from '@common/firestore.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateScoreDto } from 'src/exercises/dto/create-score.dto';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ScoreCalculator } from './score.calculator';
import { CoursesService } from 'src/courses/courses.service';
import { CourseLab } from 'src/database/entities/courseLab.entity';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { DBService } from 'src/database/db.service';
import { Exercise } from 'src/database/entities/exercise.entity';
import { UserDto } from '@common/models/user.model';
import { handleError } from 'src/database/db.errors';
import { FindOneEntityOptions, QueryConfig, QueryOptions } from 'src/database/query-options';
import { FilterOperator, paginate } from 'nestjs-paginate';
import { FindOneOptions } from '@common/types/typeorm.types';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { v4 as uuid } from 'uuid';

export const EXERCISE_PAGINATION_CONFIG: QueryConfig<Exercise> = {
  sortableColumns: ['createdAt'],
  relations: ['courseLab', 'courseLab.lab', 'studentCourse', 'studentCourse.user', 'studentCourse.course'],
  filterableColumns: {
    createdBy: [FilterOperator.EQ],
  },
  defaultSortBy: [['createdAt', 'DESC']],
};
@Injectable()
export class ExercisesService extends DBService<Exercise, CreateExerciseDto, UpdateExerciseDto> {
  constructor(
    @InjectRepository(Exercise)
    private readonly exerciseRepository: Repository<Exercise>,
    @InjectRepository(CourseLab)
    private readonly courseLabRepository: Repository<CourseLab>,
    @InjectRepository(StudentCourse)
    private readonly studentCourseRepository: Repository<StudentCourse>,
    private readonly dataSource: DataSource, // Inject DataSource
  ) {
    super(exerciseRepository, EXERCISE_PAGINATION_CONFIG);
  }

  // async create(createExerciseDto: Omit<CreateExerciseDto, 'id'>) {
  //   const newDto = this.exerciseRepository.create(createExerciseDto);
  //   const course = await this._CoursesService.findOne(createExerciseDto?.courseId);
  //   const lab = await this.courseLabRepository.findOne({
  //     where: { lab: { id: createExerciseDto?.experimentId }, course: { id: createExerciseDto?.courseId } },
  //   });
  //   const calc = new ScoreCalculator(createExerciseDto, lab, course).score;
  //   newDto.score = { ...calc };
  //   return await newDto.save();
  // }

  async setEx(id: string, createExerciseDto: Omit<CreateExerciseDto, 'id'>, user: UserDto) {
    try {
      const [studentCourse, courseLab] = await Promise.all([
        //TODO Get both from same query
        this.studentCourseRepository.findOne({
          where: { course: { id: createExerciseDto?.courseId }, user: { id: user.id } },
          relations: ['course'],
        }), // Ensure the class relation is loaded
        this.courseLabRepository.findOne({
          where: { lab: { id: createExerciseDto?.experimentId }, course: { id: createExerciseDto?.courseId } },
        }),
      ]);
      if (!courseLab) {
        throw new NotFoundException('NOT FOUND RESOURCES');
      }
      const calc = new ScoreCalculator(createExerciseDto, courseLab, studentCourse.course).score as CreateScoreDto;
      const newDto = this.exerciseRepository.create({
        createdBy: user.id,
        sessionId: user.sessionId,
        ...createExerciseDto,
        courseLab,
        studentCourse,
        id,
        score: calc,
      });
      return await newDto.save();
    } catch (error) {
      handleError(error);
    }
  }

  async update(id: string, exerciseDto: Omit<UpdateExerciseDto, 'id'>) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const result = await super.update(id, exerciseDto);
      const updatedDto = await super.findOne(id, {
        relations: ['studentCourse', 'studentCourse.course', 'studentCourse.user', 'courseLab'],
      });
      const calc = new ScoreCalculator(updatedDto, updatedDto?.courseLab, updatedDto?.studentCourse?.course).score;
      updatedDto.score = { ...calc };
      await queryRunner.manager.save(Exercise, updatedDto);
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getScore(options?: FindOneEntityOptions<Exercise>) {
    const exercise = await super.findOneBy(options);
    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }
    return this.mapScores(exercise) as CreateScoreDto;
  }

  async getAllScores(where?: FindOptionsWhere<Exercise>) {
    const exercises = await super.findAllEntities({
      where,
      relations: ['courseLab', 'courseLab.lab', 'studentCourse', 'studentCourse.user', 'studentCourse.course'],
    });
    return exercises.map(this.mapScores);
  }

  async getAllScoresPage(options?: QueryOptions<Exercise>) {
    const exercises = await super.findAll(options);
    const scores = exercises.data.map(this.mapScores);
    return { ...exercises, data: scores };
  }

  async getUniqueScoresPage(options?: QueryOptions<Exercise>, where?: FindOptionsWhere<Exercise>) {
    const queryBuilder = this.repository
      .createQueryBuilder('exercise')
      .innerJoin('exercise.studentCourse', 'studentCourse')
      .innerJoin('studentCourse.course', 'course')
      .innerJoin('exercise.courseLab', 'courseLab')
      .where(where || {})
      .andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('MAX(ex2.createdAt)', 'maxCreatedAt')
          .from(Exercise, 'ex2')
          .where('ex2.studentCourse_id = exercise.studentCourse_id')
          .andWhere('ex2.courseLab_id = exercise.courseLab_id')
          .getQuery();
        return `exercise.createdAt = (${subQuery})`;
      })
      .orderBy('exercise.createdAt', 'DESC');

    try {
      const paginatedResults = await paginate(options, queryBuilder, this.queryConfig);

      return {
        data: paginatedResults.data.map(this.mapScores),
        meta: paginatedResults.meta,
      };
    } catch (error) {
      // Handle error (e.g., log it, return a user-friendly message)
      console.error('Error fetching unique scores:', error);
      throw new Error('Could not fetch unique scores. Please try again later.');
    }
  }

  private mapScores(exercise: Exercise) {
    const { score, courseLab, studentCourse, ...cleanedExercise } = exercise;
    const scoreData: any = {
      ...score,
      lab: {
        id: courseLab?.lab?.id,
        name: courseLab?.lab?.name,
        app: courseLab?.lab?.app,
      },
      course: {
        id: studentCourse?.course?.id,
      },
      user: studentCourse?.user,
      mode: exercise.mode,
      id: exercise.id,
      createdAt: exercise.createdAt,
    };

    // Conditionally include exercise if lab.app === 'simindsx'
    if (courseLab?.lab?.app === 'simindsx') {
      const backgroundInfo = courseLab?.lab?.content?.backgroundInfo;
      const frqQuestion = backgroundInfo?.questions?.find((q) => q.type === 'frq');

      // Clone existing backgroundInfo from the exercise (e.g. student answers, time)
      const studentBackgroundInfo = exercise.backgroundInfo || {};

      cleanedExercise.backgroundInfo = {
        ...studentBackgroundInfo,
        localize: frqQuestion?.localize,
      } as any;

      scoreData.exercise = cleanedExercise;
    }

    // Conditionally add assignmentName if courseType is 'assignment'
    if (exercise?.studentCourse?.course?.courseType === 'assignment') {
      scoreData.assignmentName = exercise?.studentCourse?.course?.name;
    }

    return scoreData;
  }

  async resetScore(courseId: string, userId: string, labId: string): Promise<void> {
    // Create a query runner using the data source
    const queryRunner = this.dataSource.createQueryRunner();

    // Start a new transaction
    await queryRunner.startTransaction();

    try {
      // Subquery to get all the relevant exercise IDs
      const subQuery = this.exerciseRepository
        .createQueryBuilder('exercise')
        .select('exercise.id')
        .innerJoin('exercise.studentCourse', 'studentCourse')
        .innerJoin('exercise.courseLab', 'courseLab')
        .where('studentCourse.course_id = :courseId', { courseId })
        .andWhere('studentCourse.user_id = :userId', { userId })
        .andWhere('courseLab.courseId = :courseId', { courseId })
        .andWhere('courseLab.labId = :labId', { labId })
        .getQuery();

      // Use the subquery to delete the corresponding exercises
      await queryRunner.manager
        .createQueryBuilder()
        .delete()
        .from('exercise')
        .where(`exercise.id IN (${subQuery})`)
        .setParameters({ courseId, userId, labId })
        .execute();

      // Create a notification for the user
      const notification = queryRunner.manager.create(Notification, {
        id: uuid(),
        title: 'Score Reset Notification',
        content: `Your score for the lab "${labId}" in the course "${courseId}" has been reset.`,
        url: `courses/${courseId}/`,
        createdBy: userId,
        type: NotificationType.COURSE_UPDATE,
        user: { id: userId },
      });

      // Save the notification
      await queryRunner.manager.save(Notification, notification);

      // Commit the transaction
      await queryRunner.commitTransaction();
    } catch (error) {
      // Rollback the transaction in case of an error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }
}
