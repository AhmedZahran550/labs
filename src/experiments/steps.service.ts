import { Injectable } from '@nestjs/common';
import { QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { mapError } from '../common/firebaseErrors';
import { firestore } from '../firebase';
import { Step } from './dto/create-experiment.dto';

const EXPERIEMENTS = 'experiments';
const STEPS = 'steps';
@Injectable()
export class StepsService {
  collection = firestore.collection(EXPERIEMENTS);

  private getStepsCollection(expId: string) {
    return this.collection.doc(expId).collection(STEPS);
  }

  async add(expirementId: string, step: Step) {
    try {
      const stepsRef = this.getStepsCollection(expirementId);
      stepsRef.add(step);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async addBulk(expirementId: string, steps: Step[]) {
    try {
      const stepsRef = this.getStepsCollection(expirementId);
      for (const step of steps) {
        await stepsRef.add(step);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async set(expirementId: string, stepId: string, step: Step) {
    try {
      const stepsRef = this.getStepsCollection(expirementId);
      stepsRef.add(step);
    } catch (error) {
      console.error(error);
    }
  }

  async update(expirementId: string, stepId: string, step: Partial<Step>) {
    try {
      const stepsRef = this.getStepsCollection(expirementId);
      await stepsRef.doc(stepId).update(step);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findAll(expirementId: string, mode?: string) {
    const stepsRef = this.getStepsCollection(expirementId).orderBy(
      'order',
      'asc',
    );
    const snapshot = await stepsRef.get();
    if (!snapshot.empty) {
      return snapshot.docs.map((doc) => this.mapper(doc, mode));
    }
    return [];
  }

  async findOne(expId: string, stepId: string, mode = '') {
    const stepsRef = this.getStepsCollection(expId);
    const doc = await stepsRef.doc(stepId).get();
    if (doc.exists) {
      return this.mapper(doc as any, mode);
    }
  }

  async delete(expId: string, stepId: string) {
    try {
      const stepsRef = this.getStepsCollection(expId).doc(stepId);
      await stepsRef.delete({
        exists: true,
      });
    } catch (error) {
      mapError(error);
    }
  }

  private mapper(
    stepDoc: QueryDocumentSnapshot<FirebaseFirestore.DocumentData>,
    mode = '',
  ) {
    let step: Step = {
      ...(stepDoc.data() as Step),
      id: stepDoc.id,
    };
    const modes = stepDoc.data().modes;

    if (mode === 'test' && !!modes?.test) {
      try {
        delete step.summaryAr;
        delete step.summaryEn;
        delete step.narration;
        delete step.summary;
        delete step.details;
        step = {
          ...step,
          ...modes.test,
        };
        step.summaryEn?.trim() === '' && delete step.summaryEn;
        step.summaryAr?.trim() === '' && delete step.summaryAr;
      } catch (error) {
        console.error(error);
      }
      delete step.modes;
    }
    return step;
  }
}
