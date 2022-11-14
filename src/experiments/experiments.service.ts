import {
  BadRequestException,
  CacheInterceptor,
  CACHE_MANAGER,
  Inject,
  Injectable,
  NotFoundException,
  UseInterceptors,
} from '@nestjs/common';
import { Cache } from 'cache-manager';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { CustomersService } from 'src/customers/customers.service';
import { User } from 'src/users/entities/user.entity';
import { ApiUtil } from '../common/apiUtil';
import { mapError } from '../common/firebaseErrors';
import { firestore } from '../firebase';
import { ApiOptionsDto } from './dto/api-options.dto';
import { CreateExperimentDto } from './dto/create-experiment.dto';
import { UpdateExperimentDto } from './dto/update-experiment.dto';
import { Experiment } from './entities/experiment.entity';
import { StepsService } from './steps.service';

export interface Resistor {
  id: string;
  name: string;
  value: number;
}

const resistors: Resistor[] = [
  { id: '1k', name: '1k', value: 1000 },
  { id: '5k', name: '5k', value: 5000 },
  { id: '8k', name: '8k', value: 8000 },
  { id: '10k', name: '10k', value: 10000 },
  { id: '15k', name: '15k', value: 15000 },
  { id: '20k', name: '20k', value: 20000 },
];
const capacitors: { name: string; value: number }[] = [
  { name: '10', value: 10 },
  { name: '20', value: 20 },
  { name: '33', value: 33 },
];

const EXPERIEMENTS = 'experiments';
const EXPERIMENTS_CACHE_KEY = 'experiments';
@Injectable()
@UseInterceptors(CacheInterceptor)
export class ExperimentsService {
  collection = firestore.collection(EXPERIEMENTS);

  constructor(
    private readonly stepsService: StepsService,
    private readonly customersService: CustomersService,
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
    const exps = await this.cacheManager.get<Experiment[]>(
      EXPERIMENTS_CACHE_KEY,
    );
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
      return newExps;
    }
    return [];
  }

  async findOne(id: string, options?: ApiOptionsDto, user?: User) {
    const expDoc = await this.collection.doc(id).get();
    if (expDoc.exists) {
      let exp = this.mapper(expDoc);
      const steps = await this.stepsService.findAll(id);
      exp.steps = steps;
      const customerId = user?.customerId ?? user.customer?.id;
      if (user && customerId) {
        try {
          const customer = await this.customersService.findOne(customerId);
          if (customer?.ads) {
            (exp as any).ads = customer.ads;
          }
          if (customer?.experiment) {
            exp = {
              ...exp,
              ...customer.experiment,
            };
          }
        } catch (error) {}
      }
      if (options?.fields) {
        return ApiUtil.filterFields<Experiment>(exp, options?.fields);
      }

      return exp;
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
        newResistors = resistors?.filter((r) =>
          metaResistors.items?.map((i) => i.id).includes(r.id),
        );
      } else {
        const randomResistors = resistors
          .sort(() => Math.random() - Math.random())
          .slice(0, metaResistors.totalNumber);
        newResistors = randomResistors;
      }
    }
    return newResistors;
  }

  private getCapacitors() {
    return capacitors.sort(() => Math.random() - Math.random()).slice(0, 2);
  }

  private mapper(doc: DocumentSnapshot) {
    const exp = doc.data() as Experiment;
    exp.id = doc.id;
    exp.resistors = this.getResistors(exp);
    if (exp.key === 'ph_4') {
      exp.capacitors = this.getCapacitors();
    }

    const userInput = this.getInputValidation(exp);
    if (userInput) {
      exp.userInput = userInput;
    }
    delete (exp as any).metadata;
    return exp;

    return {
      ...doc.data(),
      id: doc.id,
      createdAt: doc.data().createdAt?.toDate(),
    } as unknown as Experiment;
  }

  private getInputValidation(exp: Experiment) {
    try {
      const inputValidation = exp.metadata?.inputValidation;
      const readings: any = [];
      if (inputValidation) {
        for (let index = 0; index < inputValidation.length; index++) {
          const item = inputValidation[index];
          const newReading: any = { ...item };
          newReading.minValue = this.getNumber(
            item.minValue.toString(),
            exp.resistors!,
          );
          newReading.maxValue = this.getNumber(
            item.maxValue.toString(),
            exp.resistors!,
          );

          readings.push(newReading);
        }
      }
      return { readings };
    } catch (error) {
      console.error(error);
    }
    return null;
  }
  private getNumber(value: string, resistors: Resistor[]) {
    const num = this.isNumber(value)
      ? Number(value)
      : this.equationToNumber(value, resistors);
    return Number(num);
  }

  private isNumber = (text: string): boolean => {
    return !isNaN(parseFloat(String(text))) && isFinite(Number(text));
  };
  private equationToNumber = (
    equation: string,
    selectedResistors: Resistor[],
  ) => {
    const list = selectedResistors.map((r, index) => ({
      from: 'R' + index,
      to: r.value.toString(),
    }));
    const evalEquation = this.replaceAll(equation, list);
    const value = eval(evalEquation);
    return value as number;
  };

  private replaceAll(
    text: string,
    replaceWith: { from: string; to: string }[],
  ) {
    let newText = text;
    for (const item of replaceWith) {
      const regex = new RegExp(item.from, 'g');
      newText = newText.replace(regex, item.to);
    }
    return newText;
  }
}
