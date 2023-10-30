import { NotFoundException } from '@nestjs/common';
import { Cache } from 'cache-manager';
import {
  CollectionReference,
  DocumentData,
  DocumentSnapshot,
  getFirestore,
} from 'firebase-admin/firestore';
import { firestore, Timestamp } from 'src/firebase';
import { APIOptions } from './api.options';
import { paginateFirestore } from './paging/firebase.paging';
import { PageDto } from './paging/page.dto';

const DEFAULT_CACHE_TTL = 1000 * 60 * 5;

export class FirestoreService<T, R = T> {
  collection: CollectionReference<DocumentData>;

  constructor(
    public readonly collectionName: string,
    private readonly cacheManager?: Cache,
  ) {
    this.collection = firestore.collection(collectionName);
  }

  async findAll(options?: APIOptions) {
    if (!!options?.cache?.enabled) {
      const cachedItems = await this.cacheManager.get(
        options.cache.key ?? this.collectionName,
      );
      if (cachedItems) {
        return cachedItems as T[];
      }
    }

    const coll = this.getCollection(options);
    const snapshot = await coll.get();
    let items = [] as T[];
    if (!snapshot.empty) {
      items = snapshot.docs.map(this.mapper, this);
    }

    options?.cache?.enabled &&
      (await this.cacheManager.set(
        options.cache.key ?? this.collectionName,
        items,
        options.cache.ttlInMillis ?? DEFAULT_CACHE_TTL,
      ));
    return items;
  }

  async findAllPaginated(paging?: PageDto) {
    if (!!paging) {
      const coll = this.getCollection();
      const res = await paginateFirestore<T>(coll, paging, this.mapper);
      return res;
    }
   return this.findAll() ;
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (doc.exists) return this.mapper(doc);
  }

  async create(createDto: Omit<T, 'id'>, options?: APIOptions) {
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    const timestamp = Timestamp.now();
    const doc = await this.collection.add({ ...serializedObj, timestamp });
    !!this.cacheManager &&
      !!options?.cache?.enabled &&
      (await this.cacheManager.del(this.collectionName));
    return { ...createDto, id: doc.id } as T;
  }

  async set(id: string, createDto: T, options?: APIOptions): Promise<T> {
    const timestamp = Timestamp.now();
    const serializedObj = options?.serializeObject
      ? JSON.parse(JSON.stringify(createDto))
      : createDto;
    await this.collection.doc(id).set({ ...serializedObj, timestamp });
    !!this.cacheManager &&
      !!options?.cache?.enabled &&
      (await this.cacheManager?.del(this.collectionName));
    return { ...createDto, id, timestamp } as T;
  }

  async update(id: string, updateDto: R) {
    try {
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

  async batchCreate(dtoList: T[]) {
    // Get a new write batch
    try {
      const batch = firestore.batch();
      const timestamp = Timestamp.now();
      for (const dto of dtoList) {
        batch.create(this.collection.doc(), { ...dto, timestamp });
      }
      await batch.commit();
    } catch (error) {
      console.error(error);
    }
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

  getTimestamp() {
    return Timestamp.now();
  }

  toTimestamp(date: Date) {
    return Timestamp.fromDate(date);
  }

  fromMillisToTimestamp(milliseconds: number) {
    return Timestamp.fromMillis(milliseconds);
  }

  fromTimestamp(timestamp: Timestamp): Date {
    return timestamp.toDate();
  }
}
