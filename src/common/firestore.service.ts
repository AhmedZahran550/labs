import { NotFoundException } from '@nestjs/common';
import { Cache } from 'cache-manager';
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
  cache?: {
    enabled: boolean;
    ttlInMillis?: number; // 0 means no expiration
    max?: number;

    key?: string; // default to collection name
  };
}

const DEFAULT_CACHE_TTL = 1000 * 60 * 5;

export class FirestoreService<T, R> {
  collection: CollectionReference<DocumentData>;
  // private readonly cacheManager: Cache;

  constructor(
    public readonly collectionName: string,
    private readonly cacheManager?: Cache,
  ) {
    this.collection = firestore.collection(collectionName);
  }

  async findAll(options?: APIOptions) {
    if (options?.cache && options.cache?.enabled) {
      const cachedItems = await this.cacheManager.get(
        options.cache.key ?? this.collectionName,
      );
      if (cachedItems) {
        console.log('getting data from cache');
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

  async findOne(id: string) {
    const doc = await this.collection.doc(id).get();
    if (doc.exists) return this.mapper(doc);
  }

  async create(createDto: Omit<T, 'id'>) {
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    const timestamp = Timestamp.now();
    const doc = await this.collection.add({ ...serializedObj, timestamp });
    !!this.cacheManager && (await this.cacheManager.del(this.collectionName));
    return { ...createDto, id: doc.id } as T;
  }

  async set(id: string, createDto: T) {
    const timestamp = Timestamp.now();
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    await this.collection.doc(id).set({ ...serializedObj, timestamp });
    !!this.cacheManager && (await this.cacheManager?.del(this.collectionName));
    return { ...createDto, id };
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
}
