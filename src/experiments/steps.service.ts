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
    @Inject(CACHE_MANAGER) cacheManger: CacheStore,
  ) {
    super(stepEntityRepository, {} as any, cacheManger, 3600 * 24);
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
        await this.add(experimentId, step, user);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOneStep(expId: string, stepId: string, mode = '', options?: FindOneEntityOptions<StepEntity>) {
    const doc = await super.findOne(stepId, options);
    if (doc) {
      return this.mapper(doc as any, mode);
    }
  }

  async findAllSteps(experimentId: string, mode?: string, options?: FindAllOptions<StepEntity>): Promise<any[]> {
    if (mode) {
      // Use QueryBuilder to filter by mode within the JSON content
      const data = await this.stepEntityRepository
        .createQueryBuilder('steps')
        .where('steps.lab_id = :experimentId', { experimentId })
        .andWhere(`steps.content->'modes' ? :mode`, { mode }) // Check if the mode exists in content.modes
        .orderBy('steps.order', 'ASC') // Order by the "order" field
        .getMany();

      // Map and return the data
      return data.map((doc) => this.mapper(doc, mode));
    } else {
      // Use the standard find method for normal requests
      const data = await super.findAllEntities({
        ...options,
        where: { lab: { id: experimentId } },
        order: { order: 'ASC' },
      });

      // Map and return the data
      return data.map((doc) => this.mapper(doc));
    }
  }

  private mapper(step: StepEntity, mode = '') {
    const modes = step.content.modes;

    // Handle mode-specific mapping
    if (mode === 'test' && !!modes?.test) {
      try {
        const testMode = modes.test;

        // Check and delete fields only if they exist
        if (step.content.summaryAr) delete step.content.summaryAr;
        if (step.content.summaryEn) delete step.content.summaryEn;
        if (step.content.narration) delete step.content.narration;
        if (step.content.summary) delete step.content.summary;
        if (step.content.details) delete step.content.details;
        if (step.content.modes) delete step.content.modes;

        // Merge test mode fields into the step
        step = {
          ...step.content,
          ...testMode,
        };

        // Check and delete empty summary fields in the test mode
        if (step.content?.summaryEn?.trim() === '') delete step.content.summaryEn;
        if (step.content?.summaryAr?.trim() === '') delete step.content.summaryAr;
      } catch (error) {
        console.error('Error mapping step for test mode:', error);
      }
    }

    // Return the transformed step
    const returnedStep = {
      ...step.content,
      ...step,
    };
    delete returnedStep.content;
    return returnedStep;
  }
}
