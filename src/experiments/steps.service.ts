import { Injectable } from '@nestjs/common';
import { mapError } from 'src/common/firebaseErrors';
import { firestore } from '../firebase';
import { Step } from './dto/create-experiment.dto';

const EXPERIEMENTS = 'experiments';
const STEPS = 'steps';
@Injectable()
export class StepsService {
  collection = firestore.collection(EXPERIEMENTS);

  async add(expirementId: string, step: Step) {
    try {
      const stepsRef = this.collection.doc(expirementId).collection(STEPS);
      stepsRef.add(step);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async set(expirementId: string, stepId: string, step: Step) {
    try {
      const stepsRef = this.collection.doc(expirementId).collection(STEPS);
      stepsRef.add(step);
    } catch (error) {
      console.error(error);
    }
  }

  async update(expirementId: string, stepId: string, step: Partial<Step>) {
    try {
      const stepsRef = this.collection.doc(expirementId).collection(STEPS);
      stepsRef.add(step);
    } catch (error) {
      console.error(error);
    }
  }

  async findAll(expirementId: string) {
    const stepsRef = this.collection
      .doc(expirementId)
      .collection(STEPS)
      .orderBy('order', 'asc');
    const snapshot = await stepsRef.get();
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => d.data()) as Step[];
    }
    return [];
  }

  async findOne(id: string, stepId: string) {
    const stepsRef = this.collection.doc(id).collection(STEPS);
    const doc = await stepsRef.doc(stepId).get();
    if (doc.exists) {
      return doc.data();
    }
  }

  async delete(expirementId: string, stepId: string) {
    try {
      const stepsRef = this.collection
        .doc(expirementId)
        .collection(STEPS)
        .doc(stepId);
      await stepsRef.delete({
        exists: true,
      });
    } catch (error) {
      mapError(error);
    }
  }
}
