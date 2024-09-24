import { Inject, Injectable } from '@nestjs/common';
import { QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { mapError } from '../common/firebaseErrors';
import { firestore } from '../firebase';
import { DBService } from 'src/database/db.service';
import { Steps as StepEntity } from 'src/database/entities/steps.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { RemoveOptions, Repository, SaveOptions } from 'typeorm';
import { Step } from 'src/experiments/entities/experiment.entity';
import { ExperimentService } from './experiments.service';
import { UserDto } from '@common/models/user.model';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { FindAllOptions, FindOneEntityOptions } from 'src/database/query-options';

@Injectable()
export class StepsService extends DBService<StepEntity, Step> {
  constructor(
    @InjectRepository(StepEntity)
    private stepEntityRepository: Repository<StepEntity>,
    @Inject(CACHE_MANAGER)cacheManger:CacheStore
  ) {
    super(stepEntityRepository,{}as any,cacheManger,3600*24);
  }

  async add(experimentId: string, step: Step, user: UserDto) {
    try {
      return this.create({
        order: step.order,
        content: { ...step },
        lab: { id: experimentId },
        createdBy: user.id,
      } as any);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async addBulk(experimentId: string, steps: Step[], user: UserDto) {
    try {
      for (const step of steps) {
        await this.add(experimentId,step,user);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOneStep(expId: string, stepId: string, mode = '',options?:FindOneEntityOptions<StepEntity>) {
    const doc = await super.findOne(stepId,options);
    if (doc) {
      return this.mapper(doc as any, mode);
    }
  }


  async findAllSteps(experimentId: string, mode?: string,options?:FindAllOptions<StepEntity>) {
    const data = await super.findAllEntities({
      ...options,
      where: { lab: { id: experimentId } },
      order: { order: 'ASC' },  // Order the steps by the "order" field
    });
  
    if (data?.length) {
      return data.map((doc) => this.mapper(doc, mode));
    }
    return [];
  }


  private mapper(step: StepEntity, mode = '') {
 
    const modes = step.content.modes;

    if (mode === 'test' && !!modes?.test) {
      try {
        delete step.content.summaryAr;
        delete step.content.summaryEn;
        delete step.content.narration;
        delete step.content.summary;
        delete step.content.details;
        delete step.content.modes;
        step = {
          ...step.content,
          ...modes.test,
        };
        step.content.summaryEn?.trim() === '' && delete step.content.summaryEn;
        step.content.summaryAr?.trim() === '' && delete step.content.summaryAr;
      } catch (error) {
        console.error(error);
      }
    }
    const returnedStep = {
      ...step.content,
      ...step
      }
      delete returnedStep.content
    return returnedStep;
  }
}
