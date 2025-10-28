import { NotFoundException } from '@nestjs/common';
import { CacheStore } from '@nestjs/cache-manager';

import { CollectionReference, DocumentData, DocumentSnapshot, getFirestore } from 'firebase-admin/firestore';
import { firestore, Timestamp } from 'src/firebase';
import { APIOptions, Filter } from './api.options';
import { paginateFirestore } from './paging/firebase.paging';
import { Page, PageDto } from './paging/page.dto';

const DEFAULT_CACHE_TTL = 60 * 60; // Time-to-live in seconds (1 h)

export class FirestoreService<T, R = T> {
  collection: CollectionReference<DocumentData>;
  TTL = process.env.CACHE_STORE === 'redis' ? { ttl: DEFAULT_CACHE_TTL } : DEFAULT_CACHE_TTL * 1000;
  constructor(
    public readonly collectionName: string,
    private readonly cacheManager?: CacheStore,
  ) {
    this.collection = firestore.collection(collectionName);
  }

  async findAll(options?: APIOptions) {
    const cacheEnabled = !!this.cacheManager && options?.cache?.enabled;
    if (cacheEnabled) {
      const cachedItems = await this.cacheManager.get(options?.cache?.key ?? this.collectionName);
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

    !!cacheEnabled && (await this.cacheManager.set(options?.cache?.key ?? this.collectionName, items, this.TTL));
    return items;
  }

  async findAllPaginated(paging?: PageDto, options?: APIOptions) {
    try {
      if (!!this.cacheManager) {
        const cachedItems = await this.cacheManager.get(
          options?.cache?.key ?? `${this.collectionName}${paging.limit ?? ''}${paging?.next ?? ''}`,
        );
        if (cachedItems) {
          return cachedItems as Page<T>;
        }
      }
      const coll = this.getCollection(options);
      const res = await paginateFirestore<T>(coll, paging, this.mapper);
      !!this.cacheManager &&
        (await this.cacheManager.set(
          options?.cache?.key ?? `${this.collectionName}${paging.limit}${paging?.next ?? ''}`,
          res,
          this.TTL,
        ));
      return res;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (doc.exists) return this.mapper(doc);
  }

  async create(createDto: Omit<T, 'id'>, options?: APIOptions) {
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    const timestamp = Timestamp.now();
    const doc = await this.collection.add({ ...serializedObj, timestamp });
    if (!!this.cacheManager) {
      const keys = await (this.cacheManager as any).store.keys();
      const collectionCaches = keys.filter((key: string) => key.startsWith(this.collectionName));
      if (collectionCaches.length > 0) await (this.cacheManager as any).store.mdel(...collectionCaches);
    }
    return { ...createDto, id: doc.id } as T;
  }

  async set(id: string, createDto: T, options?: APIOptions): Promise<T> {
    const timestamp = Timestamp.now();
    const serializedObj = options?.serializeObject ? JSON.parse(JSON.stringify(createDto)) : createDto;
    await this.collection.doc(id).set({ ...serializedObj, timestamp });
    if (!!this.cacheManager) {
      const keys = await (this.cacheManager as any).store.keys();
      const collectionCaches = keys.filter((key: string) => key.startsWith(this.collectionName));
      if (collectionCaches.length > 0) await (this.cacheManager as any).store.mdel(...collectionCaches);
    }
    return { ...createDto, id, timestamp } as T;
  }

  async update(id: string, updateDto: R, options?: APIOptions) {
    try {
      if ((updateDto as any).timestamp) {
        delete (updateDto as any).timestamp;
      }
      const serializedObj = options?.serializeObject ? JSON.parse(JSON.stringify(updateDto)) : updateDto;
      const updated = await this.collection.doc(id).update(serializedObj);
      if (!!this.cacheManager) {
        const keys = await (this.cacheManager as any).store.keys();
        const collectionCaches = keys.filter((key: string) => key.startsWith(this.collectionName));
        if (collectionCaches.length > 0) await (this.cacheManager as any).store.mdel(...collectionCaches);
      }
      return updated;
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

  async removeBy(filters: Filter[]) {
    const coll = await this.getCollection({ filters });
    const snapshot = await coll.get();
    const batch = firestore.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });
    return batch.commit();
  }

  mapper(doc: DocumentSnapshot<DocumentData>) {
    const obj = { ...doc.data(), id: doc.id };
    if (doc.data().timestamp)
      try {
        (obj as any).createdAt = doc.data().timestamp.toDate();
        delete (obj as any).timestamp;
      } catch (error) {
        console.warn('error while parsing timestamp in', this.collectionName, doc.id);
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
    let coll: CollectionReference<DocumentData> = this.collection;
    if (options?.filters) {
      for (let index = 0; index < options.filters.length; index++) {
        const filter = options.filters[index];
        let value = filter.value;
        if (value instanceof Date) {
          value = Timestamp.fromDate(value);
        }

        coll = coll.where(filter.field, filter.operation ?? '==', value) as CollectionReference<DocumentData>;
      }
    }
    if (options?.sort) {
      for (const sort of options.sort) {
        coll = coll.orderBy(sort.field, sort.direction) as CollectionReference<DocumentData>;
      }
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

  fromTimestamp(timestamp: Timestamp): Date | undefined {
    if (timestamp) {
      return timestamp.toDate();
    }
    return undefined;
  }
}
