import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { firestore, Timestamp } from 'src/firebase';

@Injectable()
export class FirebaseService<T, R> {
  collection;

  init(collectionName: string) {
    this.collection = firestore.collection(collectionName);
  }

  async findAll() {
    const snapshot = await this.collection.get();
    return snapshot || snapshot.docs.length > 0
      ? snapshot.docs.map((d) => d.data())
      : [];
  }

  async findOne(id: string) {
    const snapshot = await this.collection.doc(id).get();
    if (snapshot.exists) return snapshot.data();
  }

  async create(createDto: T) {
    const timestamp = Timestamp.now();
    const exp = await this.collection.add({ ...createDto, timestamp });
    return exp;
  }

  async set(id: string, createDto: T) {
    const existsExp = await this.collection.doc(id).get();
    if (existsExp.exists) {
      throw new BadRequestException('ID already exists');
    }
    const timestamp = Timestamp.now();
    const exp = await this.collection.doc(id).set({ ...createDto, timestamp });
    return exp;
  }

  async update(id: string, updateDto: R) {
    try {
      return await this.collection
        .doc(id)
        .update(JSON.parse(JSON.stringify(updateDto)));
    } catch (error) {
      if (error.code === 5) {
        throw new NotFoundException('Resource not found');
      }
      throw error;
    }
  }

  remove(id: string) {
    return this.collection.doc(id).delete();
  }
}
