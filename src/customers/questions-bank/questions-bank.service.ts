import { Injectable, NotFoundException } from '@nestjs/common';
import { PostQuizQuestion } from '../../experiments/entities/experiment.entity';
import { Timestamp, firestore } from '../../firebase';
import { DocumentSnapshot } from 'firebase-admin/firestore';

const CUSTOMERS = 'customers';
const POSTQUIZ_BANK = 'postquizBank';
@Injectable()
export class QuestionsBankService {
  private collection = firestore.collection(CUSTOMERS);

  private getBankCollection(customerId: string) {
    return this.collection.doc(customerId).collection(POSTQUIZ_BANK);
  }

  async create(customerId: string, createQuestionsBankDto: PostQuizQuestion) {
    const bankRef = this.getBankCollection(customerId);
    const serializedObj = JSON.parse(JSON.stringify(createQuestionsBankDto));
    const timestamp = Timestamp.now();
    await bankRef.add({ ...serializedObj, timestamp });
    return;
  }

  async findAll(customerId: string) {
    const bankRef = this.getBankCollection(customerId);
    const snapshot = await bankRef.get();
    if (!snapshot.empty) {
      return snapshot.docs.map(this.mapper);
    }
  }

  async findOne(customerId: string, id: string) {
    const bankRef = this.getBankCollection(customerId);
    const question = await bankRef.doc(id).get();
    if (question.exists) {
      return this.mapper(question);
    }
  }

  async update(
    customerId: string,
    id: string,
    updateQuestionsBankDto: Partial<PostQuizQuestion>,
  ) {
    try {
      const bankRef = this.getBankCollection(customerId);
      const serializedObj = JSON.parse(JSON.stringify(updateQuestionsBankDto));
      return await bankRef.doc(id).update(serializedObj);
    } catch (error) {
      if (error.code === 5) {
        throw new NotFoundException('Resource not found');
      }
      throw error;
    }
  }

  async remove(customerId: string, id: string) {
    try {
      const bankRef = this.getBankCollection(customerId);
      return await bankRef.doc(id).delete();
    } catch (error) {
      if (error.code === 5) {
        throw new NotFoundException('Resource not found');
      }
      throw error;
    }
  }

  private mapper(doc: DocumentSnapshot<any>) {
    const obj = { ...doc.data(), id: doc.id };
    if (doc.data().timestamp)
      try {
        (obj as any).createdAt = doc.data().timestamp.toDate();
        delete (obj as any).timestamp;
      } catch (error) {}
    return obj as PostQuizQuestion;
  }
}
