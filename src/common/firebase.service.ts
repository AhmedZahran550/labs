import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CollectionReference, DocumentData } from 'firebase-admin/firestore';
import { CreateCustomerDto } from 'src/customers/dto/create-customer.dto';
import { firestore, Timestamp } from 'src/firebase';

@Injectable()
export class FirebaseService<T, R> {
  collection: CollectionReference<DocumentData>;

  init(collectionName: string) {
    this.collection = firestore.collection(collectionName);
  }

  async findAll() {
    const snapshot = await this.collection.get();
    if (snapshot.empty) {
      return [] as T[];
    }

    return snapshot.docs.map((d) => {
      const docData = d.data();
      const obj = { ...docData, id: d.id };
      if (!!docData.timestamp) {
        (obj as any).createdAt = docData.timestamp.toDate();
        delete (obj as any).timestamp;
      }
      return obj as T;
    });
  }

  async findOne(id: string) {
    const snapshot = await this.collection.doc(id).get();
    if (snapshot.exists) return { ...snapshot.data(), id } as T;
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
