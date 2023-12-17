import { BadRequestException } from '@nestjs/common';
import { firestore as Firestore } from 'firebase-admin';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { User } from '../../auth/entities/user.entity';
import { firestore } from '../../firebase';
import { Page, PageDto } from './page.dto';

// base64 encode the snapshot's path
const encodeCursor = (
  snapshot: Firestore.DocumentSnapshot | Firestore.QueryDocumentSnapshot,
) => {
  return Buffer.from(snapshot.ref.path).toString('base64');
};

const decodeCursor = (cursor: string) => {
  return Buffer.from(cursor, 'base64').toString('utf8');
};

export const paginateFirestore = async <T>(
  query: Firestore.Query,
  pageDto: PageDto,
  mapper: (doc: DocumentSnapshot) => T,
): Promise<Page<T>> => {
  // get one more item for hasNextPage

  const { next: cursor, limit } = pageDto;
  let q = query.limit(limit + 1);
  if (cursor) {
    // If a cursor is passed, convert it to a path and get a snapshot of the document
    const path = decodeCursor(cursor);
    if (!path) {
      throw new BadRequestException('Invalid cursor');
    }

    const snap = await firestore.doc(path).get();

    if (!snap.exists) {
      return { items: [], hasNextPage: false } as Page<T>;
    }
    // pass to startAfter
    q = q.startAfter(snap);
  }

  const [snapshot , totalRowCount] = await Promise.all([ await q.get() , (await query.count().get()).data()]);
  const hasMore = snapshot.size > limit;
  const docs = snapshot.docs.slice(0, limit);

  // make the path of the last document a cursor
  const endCursor = hasMore ? encodeCursor(docs[docs.length - 1]) : null;
  const items = docs.map(mapper);
  return Page.from<T>({
    items: items as unknown as T[],
    hasMore,
    limit,
    totalRowCount:totalRowCount.count,
    next: endCursor,
  });
};
