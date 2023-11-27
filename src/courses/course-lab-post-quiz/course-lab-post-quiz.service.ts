import { Injectable, ConflictException } from '@nestjs/common';
import { firestore } from '../../firebase';
import { PostQuizQuestion } from '../../experiments/entities/experiment.entity';
import { mapError } from '../../common/firebaseErrors';
import { Timestamp } from 'src/firebase';
import { DocumentData, DocumentSnapshot } from 'firebase-admin/firestore';
import { ApiOptionsDto } from '../../experiments/dto/api-options.dto';
import { PostquizService } from '../../experiments/postquiz.service';
import { AddBulkPostquizDto } from './dto/create-labPostQuiz.dto';

const COURSES = 'courses';
const Labs = 'labs';
const POSTQUIZ = 'postquiz';
@Injectable()
export class CourseLabPostQuizService {
  private collection = firestore.collection(COURSES);
  constructor(private postquizService: PostquizService) {}
  private getLabPostquizCollection(courseId: string, labId: string) {
    return this.collection
      .doc(courseId)
      .collection(Labs)
      .doc(labId)
      .collection(POSTQUIZ);
  }

  async set(
    courseId: string,
    labId: string,
    question: PostQuizQuestion,
    id?: string,
  ) {
    try {
      if (labId !== question.expId) {
        throw new ConflictException(
          'the request conflicts with the current state of the resource.',
          'Conflict',
        );
      }
      const postquizRef = this.getLabPostquizCollection(courseId, labId);
      const timestamp = Timestamp.now();
      const serialized = JSON.parse(JSON.stringify(question));
      if (id) {
        delete question.id;
        return postquizRef
          .doc(id)
          .set({ ...JSON.parse(JSON.stringify(question)), timestamp });
      }
      return postquizRef.add({ ...serialized, timestamp });
    } catch (error) {
      throw error;
    }
  }

  async setBulk(
    courseId: string,
    labId: string,
    questions: AddBulkPostquizDto['question'],
  ) {
    try {
      const postquizRef = this.getLabPostquizCollection(courseId, labId);
      const timestamp = Timestamp.now();
      questions.map((question) => {
        if (labId !== question.expId) {
          throw new ConflictException(
            'the request conflicts with the current state of the resource.',
            'Conflict',
          );
        }
        const serialized = JSON.parse(JSON.stringify(question));
        const id = question.id;
        if (id) {
          delete question.id;
          return postquizRef
            .doc(id)
            .set({ ...JSON.parse(JSON.stringify(question)), timestamp });
        }
        return postquizRef.add({ ...serialized, timestamp });
      });
    } catch (error) {
      throw error;
    }
  }

  async findAll(courseId: string, labId: string, options: ApiOptionsDto) {
    const postquizRef = this.getLabPostquizCollection(courseId, labId);
    let snapshot = await postquizRef.get();
    if (snapshot.empty && !options?.unity) return;
    const questions = snapshot.empty
      ? await this.postquizService.findAll(labId)
      : snapshot.docs.map(this.mapper);
    if (!options?.unity) return questions;
    const graphQuestions = questions.filter((q) => q.questionType === 'graph');
    const mcqQuestions = questions.filter((q) => q.questionType === 'mcq');
    return [
      ...this.getRandomQuestions(mcqQuestions, 2),
      ...this.getRandomQuestions(graphQuestions, 1),
    ];
  }

  async findOne(courseId: string, labId: string, questionId: string) {
    const postquizRef = this.getLabPostquizCollection(courseId, labId);
    const doc = await postquizRef.doc(questionId).get();
    if (!doc.exists) {
      return this.mapper(doc);
    }
  }
  async update(
    courseId: string,
    labId: string,
    questionId: string,
    question: Partial<PostQuizQuestion>,
  ) {
    try {
      const postquizRef = this.getLabPostquizCollection(courseId, labId);
      const serialized = JSON.parse(JSON.stringify(question));
      await postquizRef.doc(questionId).update(serialized);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async remove(courseId: string, labId: string, questionId: string) {
    try {
      const postquizRef = this.getLabPostquizCollection(courseId, labId);
      await postquizRef.doc(questionId).delete();
    } catch (error) {
      mapError(error);
    }
  }

  private getRandomQuestions = (
    Questions: PostQuizQuestion[],
    count: number,
  ) => {
    const randomArray = Questions.sort(() => Math.random() - 0.5);
    return randomArray.slice(0, count);
  };

  private mapper(doc: DocumentSnapshot<DocumentData>) {
    const obj = { ...doc.data(), id: doc.id };
    if (doc.data().timestamp)
      try {
        (obj as any).createdAt = doc.data().timestamp.toDate();
        delete (obj as any).timestamp;
      } catch (error) {
        console.warn('error while parsing timestamp in', doc.id);
      }
    return obj as any as PostQuizQuestion;
  }
}
