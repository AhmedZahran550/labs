import { Injectable } from '@nestjs/common';
import { mapError } from '../common/firebaseErrors';
import { firestore } from '../firebase';
import { PostQuizQuestion } from './entities/experiment.entity';

const EXPERIEMENTS = 'experiments';
const POSTQUIZ = 'postquiz';
@Injectable()
export class PostquizService {
  collection = firestore.collection(EXPERIEMENTS);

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

  async set(experimentId: string, questionId: string, question: PostQuizQuestion) {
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
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    return [];
  }


  
}
