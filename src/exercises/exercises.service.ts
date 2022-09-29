import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { firestore, Timestamp } from '../firebase';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';

export const EXERCISESES = 'exercises';
@Injectable()
export class ExercisesService {
  collection = firestore.collection(EXERCISESES);

  async findAll() {
    const exps = await this.collection
      // .select('id', 'name')
      .get();
    return exps || exps.docs.length > 0 ? exps.docs.map((d) => d.data()) : [];
  }

  async findOne(id: string) {
    const exp = await this.collection.doc(id).get();
    if (exp.exists) return exp.data();
  }

  async create(createExerciseDto: CreateExerciseDto) {
    const timestamp = Timestamp.now();

    const exp = await this.collection.add({ ...createExerciseDto, timestamp });
    return { ...createExerciseDto, id: exp.id };
  }

  async set(id: string, createExerciseDto: CreateExerciseDto) {
    console.log(createExerciseDto);
    const existsExp = await this.collection.doc(id).get();
    if (existsExp.exists) {
      throw new BadRequestException('ID already exists');
    }
    const timestamp = Timestamp.now();

    const doc = { ...createExerciseDto, id, timestamp };
    const newDoc = JSON.parse(JSON.stringify(doc));
    await this.collection.doc(id).set(newDoc);
    return doc;
  }

  async patch(id: string, updateExerciseDto: UpdateExerciseDto) {
    try {
      return await this.collection
        .doc(id)
        .update(JSON.parse(JSON.stringify(updateExerciseDto)));
    } catch (error) {
      if (error.code === 5) {
        throw new NotFoundException('Resource not found');
      }
      throw error;
    }
  }

  remove(id: string) {
    return `This action removes a #${id} exercise`;
  }
}
