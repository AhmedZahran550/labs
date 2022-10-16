import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  CollectionReference,
  DocumentData,
  DocumentSnapshot,
  WhereFilterOp,
} from 'firebase-admin/firestore';
import { firestore, Timestamp } from 'src/firebase';

export interface Sort {
  direction: 'asc' | 'desc';
  field: string;
}
export interface Filter {
  field: string;
  value: any;
  operation?: WhereFilterOp;
}

export interface APIOptions {
  sort?: Sort[];
  page?: number;
  filters?: Filter[];
}

export class FirebaseService<T, R> {
  collection: CollectionReference<DocumentData>;

  constructor(public readonly collectionName: string) {
    this.collection = firestore.collection(collectionName);
  }

  async findAll(options?: APIOptions) {
    const coll = this.getCollection(options);

    const snapshot = await coll.get();
    if (snapshot.empty) {
      return [] as T[];
    }

    return snapshot.docs.map(this.mapper, this);
  }

  private getCollection(options?: APIOptions) {
    if (!options || !options.filters || options.filters.length === 0)
      return this.collection;
    let coll;
    for (let index = 0; index < options.filters.length; index++) {
      const filter = options.filters[index];
      coll = this.collection.where(
        filter.field,
        filter.operation ?? '==',
        filter.value,
      );
    }
    return coll as CollectionReference<DocumentData>;
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (doc.exists) return this.mapper(doc);
  }

  async create(createDto: Omit<T, 'id'>) {
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    const timestamp = Timestamp.now();
    const doc = await this.collection.add({ ...serializedObj, timestamp });
    return { ...createDto, id: doc.id };
  }

  async set(id: string, createDto: T) {
    const existsExp = await this.collection.doc(id).get();
    if (existsExp.exists) {
      throw new BadRequestException('ID already exists');
    }
    const timestamp = Timestamp.now();
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    const exp = await this.collection
      .doc(id)
      .set({ ...serializedObj, timestamp });
    return exp;
  }

  async update(id: string, updateDto: R) {
    try {
      console.log(id, this.collectionName, updateDto);
      if ((updateDto as any).timestamp) {
        delete (updateDto as any).timestamp;
      }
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

  mapper(doc: DocumentSnapshot<DocumentData>) {
    const obj = { ...doc.data(), id: doc.id };
    if (doc.data().timestamp)
      try {
        (obj as any).createdAt = doc.data().timestamp.toDate();
        delete (obj as any).timestamp;
      } catch (error) {
        console.warn(
          'error while parsing timestamp in',
          this.collectionName,
          doc.id,
        );
      }
    return obj as T;
  }
}
