import { Injectable, ConflictException } from '@nestjs/common';
import { PostQuizQuestion } from '../../experiments/entities/experiment.entity';
import { mapError } from '../../common/firebaseErrors';
import { ApiOptionsDto } from '../../experiments/dto/api-options.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CourseLab } from 'src/database/entities/courseLab.entity';
import { DBService } from 'src/database/db.service';
import { QuestionsService } from 'src/questions/questions.service';
import { UserDto } from '@common/models/user.model';
import { systemAdminQuestions } from 'src/experiments/postquiz.controller';
import { ExperimentService } from 'src/experiments/experiments.service';

@Injectable()
export class CourseLabPostQuizService extends DBService<CourseLab> {
  constructor(
    @InjectRepository(CourseLab)
    private courseLabRepository: Repository<CourseLab>,
    private questionsService: QuestionsService,
    private labService: ExperimentService,
  ) {
    super(courseLabRepository);
  }

  async addQuestion(courseId: string, labId: string, questionId: string, user: UserDto) {
    try {
      const question = await this.questionsService.findOne(questionId, { relations: ['lab', 'customer'] });
      const courseLab = await super.findOneBy({
        where: { lab: { id: labId }, course: { id: courseId } },
        relations: ['questions'],
      });
      if (
        !courseLab ||
        !question ||
        labId !== question.lab.id ||
        (question.customer.id !== user.customer.id && question.customer.id !== systemAdminQuestions)
      ) {
        throw new ConflictException('the request conflicts with the current state of the resource.', 'Conflict');
      }
      courseLab.questions.push(question);
      await courseLab.save();
      return await courseLab.save();
    } catch (error) {
      throw error;
    }
  }

  async setBulk(courseId: string, labId: string, questionsIds: string[], user: UserDto) {
    try {
      const questions = await this.questionsService.findManyByIds(questionsIds, { relations: ['lab', 'customer'] });
      const courseLab = await super.findOneBy({
        where: { lab: { id: labId }, course: { id: courseId } },
        relations: ['questions'],
      });
      for (const question of questions) {
        if (!courseLab || !question || labId !== question.lab.id || question.customer.id !== user.customer.id) {
          throw new ConflictException('the request conflicts with the current state of the resource.', 'Conflict');
        }
        const existingQuestion = courseLab.questions.filter((q) => q.id === question.id);
        if (!existingQuestion.length) {
          courseLab.questions.push(question);
        }
      }
    } catch (error) {
      throw error;
    }
  }

  async findAllLabPostquiz(courseId: string, labId: string, user: UserDto, options: ApiOptionsDto): Promise<any[]> {
    let questions = [];
    let graphQuestions = [];
    let mcqQuestions = [];

    // Fetch the lab and its `app` value
    const lab = await this.labService.findOneBy({ where: { id: labId } }); // Assuming you have a service to fetch lab details
    const app = lab?.app || 'labsForHome'; // Default to 'labsForHome' if app is null

    if (courseId !== 'test') {
      // If student is playing get questions from courseLab
      const courseLab = await super.findOneBy({
        where: { lab: { id: labId }, course: { id: courseId } },
        relations: ['questions'],
      });

      if (courseLab.questions.length) {
        // In case of finding questions under courseLab
        // Map the questions to the desired structure using the spread operator
        questions = courseLab.questions.map((question) => ({
          ...question, // Spread existing properties
          text: question.question, // Rename 'question' to 'text'
          questionType: question.type, // Rename 'type' to 'questionType'
        }));

        // Filter questions by type
        graphQuestions = questions.filter((q) => q.questionType === 'graph');
        mcqQuestions = questions.filter((q) => q.questionType === 'mcq');
      }
    }

    if (options?.unity) {
      // In case the player is a teacher or a student with no questions in his course
      const experimentPostquizQuestions = await this.questionsService.findAllEntities({
        where: [
          {
            lab: { id: labId },
            customer: {
              id: user.customer.id,
            },
          }, // Match user's customer ID
          {
            lab: { id: labId },
            customer: {
              id: null,
            },
          }, // Match NULL customer_id
        ],
      });

      // If app is 'simindsx', return 3 random questions regardless of type
      if (app === 'simindsx') {
        const randomQuestions = experimentPostquizQuestions
          .sort(() => Math.random() - 0.5) // Shuffle questions randomly
          .slice(0, 3) // Select 3 questions
          .map((question) => ({
            ...question,
            text: question.question, // Rename 'question' to 'text'
            questionType: question.type, // Rename 'type' to 'questionType'
          }));

        return randomQuestions;
      }

      // Add more MCQ questions if there are less than 2
      if (mcqQuestions.length < 2) {
        const mcqQuestionsToAdd = experimentPostquizQuestions
          .filter((q) => q.type === 'mcq')
          .sort(() => Math.random() - 0.5) // Shuffle the questions randomly
          .slice(0, 2 - mcqQuestions.length) // Get additional MCQ questions if needed
          .map((question) => ({
            ...question,
            text: question.question, // Rename 'question' to 'text'
            questionType: question.type, // Rename 'type' to 'questionType'
          }));

        mcqQuestions.push(...mcqQuestionsToAdd);
      }

      // Add one graph question if none exist
      if (graphQuestions.length === 0) {
        const graphQuestion = experimentPostquizQuestions.find((q) => q.type === 'graph');
        if (graphQuestion) {
          graphQuestions.push({
            ...graphQuestion,
            text: graphQuestion.question, // Rename 'question' to 'text'
            questionType: graphQuestion.type, // Rename 'type' to 'questionType'
            label: graphQuestion.graphLabel,
          });
        }
      }

      // Shuffle and select the required number of questions
      return [...this.getRandomQuestions(mcqQuestions, 2), ...this.getRandomQuestions(graphQuestions, 1)];
    }

    return questions;
  }

  async findOneQuestion(courseId: string, labId: string, questionId: string) {
    const courseLab = await super.findOneBy({
      where: { lab: { id: labId }, course: { id: courseId } },
      relations: ['questions'],
    });
    return courseLab.questions.filter((q) => q.id === questionId);
  }

  async remove(courseId: string, labId: string, questionId: string) {
    try {
      const courseLab = await super.findOneBy({
        where: { lab: { id: labId }, course: { id: courseId } },
        relations: ['questions'],
      });
      courseLab.questions = courseLab.questions.filter((q) => q.id !== questionId);
      await courseLab.save();
    } catch (error) {
      mapError(error);
    }
  }

  private getRandomQuestions = (Questions: PostQuizQuestion[], count: number) => {
    const randomArray = Questions.sort(() => Math.random() - 0.5);
    return randomArray.slice(0, count);
  };
}
