import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { User } from 'src/auth/entities/user.entity';
import { CoursesService } from 'src/courses/courses.service';
import { CustomersService } from 'src/customers/customers.service';
import { v4 as uuid } from 'uuid';
import { ApiUtil } from '../common/apiUtil';
import { mapError } from '../common/firebaseErrors';
import { firestore } from '../firebase';
import { ApiOptionsDto } from './dto/api-options.dto';
import { CreateExperimentDto } from './dto/create-experiment.dto';
import { UpdateExperimentDto } from './dto/update-experiment.dto';
import { Experiment } from './entities/experiment.entity';
import { ExperimentMerger } from './experiment.merger';
import { CourseLabsService } from './../courses/courseLabs.service';
import { CourseLabDto } from './../courses/dto/create-CourseLab.dto';
import { ScoresService } from '../scores/scores.service';
import { CreateScoreDto } from './../scores/dto/create-score.dto';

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

const EXPERIEMENTS = 'experiments';
const EXPERIMENTS_CACHE_KEY = 'experiments';
@Injectable()
export class ExperimentsService {
  collection = firestore.collection(EXPERIEMENTS);

  constructor(
    @Inject(forwardRef(() => CoursesService))
    private readonly coursesService: CoursesService,
    private readonly courseLabsService: CourseLabsService,
    private readonly customersService: CustomersService,
    private readonly scoresService: ScoresService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async set(id: string, createExperimentDto: CreateExperimentDto) {
    if (createExperimentDto.key !== id) {
      throw new BadRequestException('Invalid key');
    }
    createExperimentDto.id = id;
    createExperimentDto.key = id;
    createExperimentDto.code = id;
    await this.collection.doc(id).set({ ...createExperimentDto });
  }

  async findAll() {
    const exps = await this.cacheManager.get<Experiment[]>(EXPERIMENTS_CACHE_KEY);
    if (exps) {
      return exps;
    }
    const snapshot = await this.collection.get();
    if (!snapshot.empty) {
      const newExps = snapshot.docs.map((d) => ({
        ...d.data(),
        id: d.id,
      }));
      await this.cacheManager.set(EXPERIMENTS_CACHE_KEY, newExps);
      return newExps as Experiment[];
    }
    return [];
  }

  async findOne(id: string, options?: ApiOptionsDto, user?: User) {
    try {
      const expDoc = await this.collection.doc(id).get();
      if (expDoc.exists) {
        const [lab, score] = options.courseId
          ? await Promise.all([
              await this.courseLabsService.findOne(options?.courseId, id),
              await this.scoresService.findOne(`${id}:${options?.courseId}:${user?.id}`),
            ])
          : [];

        const exp = this.mapper(expDoc, lab);
        let updatedExp = await this.updateExpWithCustOptions(exp, user);
        updatedExp = await this.updateExpWithCourseOptions(updatedExp, options.courseId, score);

        if (options?.fields) {
          updatedExp = ApiUtil.filterFields<Experiment>(updatedExp, options?.fields) as Experiment;
        }
        return updatedExp;
      }
    } catch (error) {
      throw error;
    }
  }

  async update(id: string, updateExperimentDto: UpdateExperimentDto) {
    try {
      return await this.collection.doc(id).update({ ...updateExperimentDto });
    } catch (error) {
      if (error.code === 5) {
        throw new NotFoundException('Resource not found');
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.collection.doc(id).delete({
        exists: true,
      });
    } catch (error) {
      mapError(error);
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

  private mapper(doc: DocumentSnapshot, lab?: CourseLabDto) {
    const exp = doc.data() as Experiment;
    if (lab?.timeRef) {
      exp.timeRef = lab.timeRef;
    }
    // Check if programming options are provided in the lab
    if (lab?.programming) {
      labProgrammingOverridden = true;
      // If programming is disabled in the lab, disable it in the experiment
      if (!lab.programming.enabled) {
        exp.programming = { enabled: false };
      } else {
        // If programming is enabled, update the type if provided
        if (lab.programming.type) {
          exp.programming = {
            ...exp.programming,
            type: lab.programming.type,
          };
        }
        // Ensure programming is marked as enabled
        exp.programming.enabled = true;
      }
    }
    else{labProgrammingOverridden = false;}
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
    exp.id = doc.id;
    exp.resistors = this.getResistors(exp);
    exp.capacitors = this.getCapacitors(exp);

    const userInput = this.getInputValidation(exp);
    if (userInput) {
      exp.userInput = userInput;
    }
    const components = exp?.componentsKeys?.map((component) => ({
      ...component,
      image: {
        url: `${process.env.GC_STORAGE_URL_ROOT}/images/components/${component.key}.png`,
      },
    }));
    exp.componentsKeys = components;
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

  private async updateExpWithCustOptions(exp: Experiment, user: User) {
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
      if (customer?.experiment) {
        updatedExp = {
          ...exp,
          ...customer.experiment,
        };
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

  private async updateExpWithCourseOptions(exp: Experiment, courseId: string, score: CreateScoreDto) {
    if (!courseId) {
      return exp;
    }

    try {
      const course = await this.coursesService.findOne(courseId);
      const expMerger = new ExperimentMerger(exp, score);
      const updatedExp = expMerger.course(course).build();
      return updatedExp;
    } catch (error) {
      return exp;
    }
  }
}
