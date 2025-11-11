import { ApiUtil } from '@common/apiUtil';
import { UserDto } from '@common/models/user.model';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoursesLabsService } from 'src/courses/courseLabs.service';
import { CoursesService } from 'src/courses/courses.service';
import { CustomersService } from 'src/customers/customers.service';
import { DBService } from 'src/database/db.service';
import { Page, QueryConfig, QueryOptions } from 'src/database/query-options';
import { CreateScoreDto } from 'src/exercises/dto/create-score.dto';
import { ExercisesService } from 'src/exercises/exercises.service';
import { In, Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { Lab } from '../database/entities/lab.entity';
import { ApiOptionsDto } from './dto/api-options.dto';
import { CreateExperimentDto } from './dto/create-experiment.dto';
import { Experiment } from './entities/experiment.entity';
import { ExperimentMerger } from './experiment.merger';
import { Mission } from 'src/database/entities/missions.entity';
import { MissionAction } from 'src/database/entities/missionActions.entity';
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { CourseSkill } from 'src/database/entities/courseSkill.entity';
import { ComponentsService } from 'src/components/components.service';
import { FilterOperator } from 'nestjs-paginate';
import { app } from 'firebase-admin';
export interface VariableItem {
  id: string;
  name: string;
  value: number;
  type?: 'R' | 'C';
}
export type Resistor = VariableItem;
export type Capacitor = VariableItem;

let labProgrammingOverridden = false;

export function isLabProgrammingOverridden(): boolean {
  return labProgrammingOverridden;
}

const resistors: Resistor[] = [
  { id: '1k', name: '1k', value: 1000 },
  { id: '5k', name: '5k', value: 5000 },
  { id: '8k', name: '8k', value: 8000 },
  { id: '10k', name: '10k', value: 10000 },
  { id: '15k', name: '15k', value: 15000 },
  { id: '20k', name: '20k', value: 20000 },
];
const capacitors: Capacitor[] = [
  { id: '10', name: '10', value: 10 },
  { id: '22', name: '22', value: 22 },
  { id: '33', name: '33', value: 33 },
];

export const LAB_PAGINATION_CONFIG: QueryConfig<Lab> = {
  sortableColumns: ['name', 'key', 'type', 'subject'],
  filterableColumns: {
    key: [FilterOperator.ILIKE],
    name: [FilterOperator.ILIKE],
    type: [FilterOperator.EQ],
    subject: [FilterOperator.EQ],
    app: [FilterOperator.EQ],
    disabled: [FilterOperator.EQ],
  },
  searchableColumns: ['name', 'key', 'type', 'subject'],
  defaultSortBy: [['key', 'ASC']],
};
@Injectable()
export class ExperimentService extends DBService<Lab, CreateExperimentDto> {
  constructor(
    @InjectRepository(Lab)
    private LabRepository: Repository<Lab>,
    @Inject(forwardRef(() => CoursesService))
    private readonly coursesService: CoursesService,
    @Inject(forwardRef(() => CoursesLabsService))
    private readonly courseLabsService: CoursesLabsService,
    private readonly customersService: CustomersService,
    private readonly exerciseService: ExercisesService,
    private readonly componentsService: ComponentsService,
    @InjectRepository(Mission) private missionRepository: Repository<Mission>,
    @InjectRepository(MissionAction) private missionActionRepository: Repository<MissionAction>,
    @InjectRepository(ActionSkill) private actionSkillRepository: Repository<ActionSkill>,
    @InjectRepository(CourseSkill)
    private readonly courseSkillRepository: Repository<CourseSkill>,
    @Inject(CACHE_MANAGER) cacheManger: CacheStore,
  ) {
    super(LabRepository, LAB_PAGINATION_CONFIG, cacheManger);
  }

  async putExperiment(id: string, userId: string, createExperimentDto: CreateExperimentDto): Promise<void> {
    // Ensure that the provided key matches the id
    if (createExperimentDto.key !== id) {
      throw new BadRequestException('Invalid key');
    }
    const content = { ...createExperimentDto } as any;
    delete content.key;
    delete content.name;
    delete content.createdBy;
    delete content.disabled;
    delete content.subject;
    delete content.type;
    delete content.timeRef;
    delete content.app;
    delete content.contentStatus;
    delete content.gameStatus;
    delete content.learningSystem;

    const existingLab = this.LabRepository.create({
      id,
      key: createExperimentDto.key,
      name: createExperimentDto.name,
      subject: createExperimentDto.subject,
      type: createExperimentDto.type,
      timeRef: createExperimentDto.timeRef,
      app: createExperimentDto.app,
      disabled: createExperimentDto.disabled,
      contentStatus: createExperimentDto.contentStatus,
      gameStatus: createExperimentDto.gameStatus,
      learningSystem: createExperimentDto.learningSystem,
      createdBy: userId,
      content,
    });

    // Save the updated record
    await this.LabRepository.save(existingLab);
  }

  mapContent(data: Lab) {
    const experiment = { ...data, ...data.content };
    delete experiment.content;
    return experiment as any;
  }

  async findAll(options: QueryOptions<Lab>): Promise<Page<Lab>> {
    const labs = await super.findAll(options);
    const data = labs.data.map((lab) => this.mapContent(lab));
    return { ...labs, data };
  }

  async findOneEx(id: string, options?: ApiOptionsDto, user?: UserDto) {
    try {
      const lab = await super.findOne(id);
      const expDoc = this.mapContent(lab);
      if (expDoc) {
        const courseLab =
          options.courseId &&
          (await this.courseLabsService.findOneBy({
            where: { lab: { id }, course: { id: options.courseId } },
            relations: ['lab'],
          }));
        const scores =
          courseLab &&
          (await this.exerciseService.getAllScores({
            courseLab: { id: courseLab.id },
            studentCourse: { course: { id: options.courseId }, user: { id: user.id } },
          }));
        const exp = this.mapper(expDoc, courseLab);
        let updatedExp = await this.updateExpWithCustOptions(exp, user);
        // Dynamically add relevant missions to the experiment based on the course
        const missions = await this.getMissionsForCourse(options.courseId, exp.id);
        updatedExp.missions = missions; // Attach missions dynamically
        updatedExp = await this.updateExpWithCourseOptions(updatedExp, options.courseId, scores);
        if (options?.fields) {
          updatedExp = ApiUtil.filterFields<Experiment>(updatedExp, options?.fields) as Experiment;
        }
        // Process componentsKeys with the optimized addComponentDescriptions method
        if (updatedExp.componentsKeys) {
          updatedExp.componentsKeys = await this.addComponentDescriptions(exp.componentsKeys);
        }
        return updatedExp;
      }
      return expDoc;
    } catch (error) {
      throw error;
    }
  }

  private getResistors(exp: Experiment) {
    let newResistors;
    const metaResistors = exp.metadata?.resistors;
    if (metaResistors) {
      if (metaResistors.type === 'fixed') {
        newResistors = resistors?.filter((r) => metaResistors.items?.map((i) => i.id).includes(r.id));
      } else {
        const randomResistors = resistors.sort(() => Math.random() - Math.random()).slice(0, metaResistors.totalNumber);
        newResistors = randomResistors;
      }
    }
    return newResistors;
  }
  private getCapacitors(exp: Experiment) {
    let newCapacitors;
    const metaCapacitors = exp.metadata?.capacitors;
    if (metaCapacitors) {
      if (metaCapacitors.type === 'fixed') {
        newCapacitors = capacitors?.filter((r) => metaCapacitors.items?.map((i) => i.id).includes(r.id));
      } else {
        const randomCapacitors = capacitors
          .sort(() => Math.random() - Math.random())
          .slice(0, metaCapacitors.totalNumber);
        newCapacitors = randomCapacitors;
      }
    }
    return newCapacitors;
  }
  private async addComponentDescriptions(components: any[]): Promise<any[]> {
    const keys = components.map((c) => c.key);
    const summariesMap = await this.componentsService.getSummariesByKeys(keys);

    return components.map((component) => {
      const summaryData = summariesMap[component.key] ?? {
        title: {
          ar: '',
          en: '',
        },
        text: {
          ar: '',
          en: '',
        },
      };

      return {
        ...component,
        image: {
          url: `${process.env.GC_STORAGE_URL_ROOT}/images/components/${component.key}.png`,
        },
        title: summaryData.title,
        summary: { text: summaryData.text },
      };
    });
  }

  // TODO add the fields to the CourseLabs Entity
  private mapper(exp: Experiment, lab?: any) {
    if (lab?.timeRef) {
      exp.timeRef = lab.timeRef;
    }
    // Update programming based on the new programmingType logic
    if (lab?.programmingType) {
      labProgrammingOverridden = true;
      if (lab.programmingType === 'none') {
        exp.programming = { ...exp.programming, enabled: false };
      } else {
        exp.programming = {
          ...exp.programming,
          enabled: true,
          type: lab.programmingType,
        };
      }
    } else {
      labProgrammingOverridden = false;
    }

    if (lab?.inputValidation) {
      exp.inputValidation = lab.inputValidation;
    }
    if (lab?.metadata) {
      const metadata = {
        ...exp.metadata,
      };
      for (const key of Object.keys(lab?.metadata)) {
        if (lab?.metadata[key] && Object.keys(lab?.metadata[key]).length > 0) {
          metadata[key] = lab?.metadata[key];
        }
      }
      exp.metadata = metadata;
    }
    exp.resistors = this.getResistors(exp);
    exp.capacitors = this.getCapacitors(exp);

    const userInput = this.getInputValidation(exp);
    if (userInput) {
      exp.userInput = userInput;
    }
    if (exp.survey) {
      const uid = uuid();
      exp.survey.id = uid;
    }
    delete (exp as any).metadata;
    return exp;

    // return {
    //   ...exp,
    //   createdAt: doc.data().createdAt?.toDate(),
    // } as unknown as Experiment;
  }

  private getInputValidation(exp: Experiment) {
    try {
      //I created an Input Validation array outside metadata and if the code doesn't find the new array,
      //it searches for the old inputValidation array inside metadata
      const inputValidation = exp.inputValidation ?? exp.metadata?.inputValidation;
      const readings: any = [];
      if (inputValidation) {
        for (let index = 0; index < inputValidation.length; index++) {
          const item = inputValidation[index];

          const newReading: any = { ...item };
          const items = [];
          exp.resistors && items.push(...exp.resistors.map((r) => ({ ...r, type: 'R' })));
          exp.capacitors && items.push(...exp.capacitors.map((c) => ({ ...c, type: 'C' })));
          newReading.minValue = this.getNumber(item.minValue.toString(), items);
          newReading.maxValue = this.getNumber(item.maxValue.toString(), items);
          if (item.defaultValue) {
            newReading.defaultValue = this.getNumber(item.defaultValue.toString(), items);
          }

          readings.push(newReading);
        }
      }
      return { readings };
    } catch (error) {
      console.error(error);
    }
    return null;
  }
  private getNumber(value: string, items: VariableItem[]) {
    const num = this.isNumber(value) ? Number(value) : this.equationToNumber(value, items);
    return Number(num);
  }

  private isNumber = (text: string): boolean => {
    return !isNaN(parseFloat(String(text))) && isFinite(Number(text));
  };
  private equationToNumber = (equation: string, variables: VariableItem[]) => {
    const clist = variables
      .filter((i) => i.type === 'C')
      .map((r, index) => ({
        from: 'C' + index,
        to: r.value.toString(),
      }));
    const rlist = variables
      .filter((i) => i.type === 'R')
      .map((r, index) => ({
        from: 'R' + index,
        to: r.value.toString(),
      }));
    const mergedList = [...clist, ...rlist];
    const evalEquation = this.replaceAll(equation, mergedList);
    const value = eval(evalEquation);
    return value as number;
  };

  private replaceAll(text: string, replaceWith: { from: string; to: string }[]) {
    let newText = text;
    for (const item of replaceWith) {
      const regex = new RegExp(item.from, 'g');
      newText = newText.replace(regex, item.to);
    }
    return newText;
  }

  private async updateExpWithCustOptions(exp: Experiment, user: UserDto) {
    const custId = user.customer?.id;
    try {
      let updatedExp = { ...exp };
      const customer = await this.customersService.findOne(custId);
      if (customer?.experimentOptions?.ads) {
        updatedExp.ads = customer.experimentOptions.ads;
      }
      if (customer?.experimentOptions?.avatars) {
        //experimentOptions if only we get to decide which avatars to use
        updatedExp.avatars = customer.experimentOptions.avatars;
      }
      if (customer?.experimentOptions?.leaderboard) {
        //experimentOptions if only we get to decide which leaderboard options to use
        updatedExp.leaderboard = customer.experimentOptions.leaderboard;
      }
      if (customer.experimentOptions?.accessibility) {
        const acc = customer.experimentOptions?.accessibility;
        if (!acc.enabled) {
          delete (updatedExp as any).accessibility;
        } else {
          updatedExp.accessibility = acc;
        }
      }
      if (customer.experimentOptions?.codingSkills === false) {
        delete updatedExp.programming;
      }
      return updatedExp;
    } catch (error) {
      return exp;
    }
  }

  private async updateExpWithCourseOptions(exp: Experiment, courseId: string, scores: CreateScoreDto[]) {
    if (!courseId) {
      return exp;
    }

    try {
      const course = await this.coursesService.findOne(courseId);
      const expMerger = new ExperimentMerger(exp, scores);
      const updatedExp = expMerger.course(course).build();
      return updatedExp;
    } catch (error) {
      return exp;
    }
  }

  private async getMissionsForCourse(courseId: string, experimentId: string): Promise<{ id: string }[]> {
    try {
      // Step 1: Validate that the course exists
      const course = await this.coursesService.findOne(courseId);
      if (!course) {
        throw new NotFoundException(`Course with ID ${courseId} not found.`);
      }

      // Step 2: Retrieve associated skills from the course_skill table
      const courseSkills = await this.courseSkillRepository.find({
        where: { course: { id: courseId } },
        relations: ['skill'], // Fetch the related skills
      });

      // Extract skill IDs from the courseSkills records
      const skillIds = courseSkills.map((cs) => cs.skill.id);
      if (skillIds.length === 0) {
        return []; // Return an empty array if no skills are associated with the course
      }

      // Step 3: Find actions associated with the selected skills
      const actionSkills = await this.actionSkillRepository.find({
        where: { skill: { id: In(skillIds) } },
        relations: ['missionAction'], // Ensure the relation name is correct
      });

      const actionIds = [...new Set(actionSkills.map((as) => as.missionAction.id))];
      if (actionIds.length === 0) {
        return []; // Return an empty array if no matching actions are found
      }

      // Step 4: Start building the query for missions
      const missionsQuery = this.missionRepository
        .createQueryBuilder('mission')
        .leftJoin('mission.actions', 'missionAction')
        .where('missionAction.id IN (:...actionIds)', { actionIds })
        .andWhere('mission.isActive = :isActive', { isActive: true });

      // Step 5: Add filtering for experiments
      // Always include missions with NULL or empty 'experiments' array
      missionsQuery.andWhere("mission.experiments IS NULL OR mission.experiments = '{}'");

      // Add the filter for missions where 'experiments' contains the provided 'experimentId'
      missionsQuery.orWhere('mission.experiments @> ARRAY[:...experimentIds]', { experimentIds: [experimentId] });

      // Step 6: Execute the query and return only the mission IDs
      const fetchedMissions = await missionsQuery.getMany();

      return fetchedMissions.map((mission) => ({ id: mission.id }));
    } catch (error) {
      console.error('Error fetching missions for course:', error);
      return []; // Return an empty array on error
    }
  }
}
