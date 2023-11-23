import { Injectable } from '@nestjs/common';
import { firestore } from '../firebase';
import { PostQuizQuestion } from './entities/experiment.entity';
import { DocumentData, DocumentSnapshot } from 'firebase-admin/firestore';
import { CourseLabPostQuizService } from '../courses/course-lab-post-quiz/course-lab-post-quiz.service';

const EXPERIEMENTS = 'experiments';
const POSTQUIZ = 'postquiz';
@Injectable()
export class PostquizService {
  collection = firestore.collection(EXPERIEMENTS);
  constructor() {}
  private getPostquizCollection(expId: string) {
    return this.collection.doc(expId).collection(POSTQUIZ);
  }

  async add(experimentId: string, question: PostQuizQuestion) {
    try {
      const postquizRef = this.getPostquizCollection(experimentId);
      const serializeObject = JSON.parse(JSON.stringify(question));
      postquizRef.add(serializeObject);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async addBulk(experimentId: string, questions: PostQuizQuestion[]) {
    try {
      const postquizRef = this.getPostquizCollection(experimentId);
      for (const question of questions) {
        await postquizRef.add(question);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async set(
    experimentId: string,
    questionId: string,
    question: PostQuizQuestion,
  ) {
    try {
      const postquizRef = this.getPostquizCollection(experimentId);
      postquizRef.doc(questionId).set(question);
    } catch (error) {
      console.error(error);
    }
  }

  async findAll(experimentId: string) {
    const postquizRef = this.getPostquizCollection(experimentId);
    const snapshot = await postquizRef.get();
    if (!snapshot.empty) {
      return snapshot.docs.map(this.mapper);
    }
  }

  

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
