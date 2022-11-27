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
      stepsRef.add(step);
    } catch (error) {
      console.error(error);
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

  async findOne(expId: string, stepId: string) {
    const stepsRef = this.getStepsCollection(expId);
    const doc = await stepsRef.doc(stepId).get();
    if (doc.exists) {
      return doc.data();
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
    mode: string,
  ) {
    let step: Step = {
      ...(stepDoc.data() as Step),
      id: stepDoc.id,
    };
    const modes = stepDoc.data().modes;
    delete step.modes;
    if (!!mode && !!modes) {
      try {
        step = {
          ...step,
          ...modes[mode],
        };
      } catch (error) {}
    }
    return step;
  }
}
