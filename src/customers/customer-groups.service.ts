import { ForbiddenException, Injectable } from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { UsersService } from 'src/users/users.service';
import { firestore } from '../firebase';
import { User } from 'src/auth/entities/user.entity';
import { paginateFirestore } from '../common/paging/firebase.paging';
import { PageDto } from '../common/paging/page.dto';
import { CUSTOMERS } from './customers.service';
import { DocumentSnapshot } from 'firebase-admin/firestore';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

const GROUPS = 'groups';
@Injectable()
export class CustomerGroupsService {
  private collection = firestore.collection(CUSTOMERS);

  private getSubCollection(id: string) {
    return this.collection.doc(id).collection(GROUPS);
  }

  async findAll(parentCollectionId: string) {
    const ref = this.getSubCollection(parentCollectionId);
    const snapshot = await ref.get();
    if (!snapshot.empty) {
      const items = await snapshot.docs.map(this.mapper);
      return items;
    }
  }

  async findOne(parentCollectionId: string, subCollectionId: string) {
    const ref = this.getSubCollection(parentCollectionId);
    const doc = await ref.doc(subCollectionId).get();
    if (doc.exists) {
      return this.mapper(doc as any);
    }
  }

  async create(parentCollectionId: string, data: CreateGroupDto) {
    try {
      const ref = this.getSubCollection(parentCollectionId);
      const serializedObj = JSON.parse(JSON.stringify(data));
      const doc = await ref.add(serializedObj);
      return { ...data, id: doc.id };
    } catch (error) {
      console.error(error)
    }
  }

  async update(parentCollectionId: string, subCollectionId: string, dto: UpdateGroupDto) {
    if ((dto as any).timestamp) {
      delete (dto as any).timestamp;
    }
    const ref = this.getSubCollection(parentCollectionId);
    const serializedObj = JSON.parse(JSON.stringify(dto));
    await ref.doc(subCollectionId).update(serializedObj);
    // return this.mapper();
  }

  async remove(parentCollectionId: string, subCollectionId: string) {
    const ref = this.getSubCollection(parentCollectionId);
    await ref.doc(subCollectionId).delete();
  }

  private mapper(doc: DocumentSnapshot<any>) {
    const obj = { ...doc.data(), id: doc.id };
    try {
      obj.timestamp = doc.data().timestamp?.toDate();
    } catch (error) {
      console.warn(error);
    }

    return obj;
  }
}
