import { FirebaseService } from '@common/firebase.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { User } from 'src/users/entities/user.entity';
import { CreateDraftDto } from './dto/create-draft.dto';
import { UpdateDraftDto } from './dto/update-draft.dto';

const DRAFTS = 'drafts';
@Injectable()
export class DraftsService extends FirebaseService<
  CreateDraftDto,
  UpdateDraftDto
> {
  constructor() {
    super(DRAFTS);
  }
  async updateStatus(id: string, draftDto: UpdateDraftDto, user: User) {
    const currentDraft = await this.findOne(id);
    // if (currentDraft && currentDraft.status !== 'new') {
    //   throw new BadRequestException("status can't be changed");
    // }

    const newDraft = {
      status: draftDto.status,
      updatedBy: {
        id: user.id,
        email: user.email,
      },
    };
    // TODO convert to transaction
    const api = new FirebaseService(currentDraft.document.collectionName);
    console.log({
      document: currentDraft.document,
      data: currentDraft.data,
      draftId: currentDraft.id,
      update: newDraft,
    });
    await api.update(currentDraft.document.id, currentDraft.data);
    await this.update(currentDraft.id, newDraft);
  }
}
