import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { UserDto } from 'src/common/models/user.model';
import { CreateDraftDto } from './dto/create-draft.dto';
import { UpdateDraftDto } from './dto/update-draft.dto';

const DRAFTS = 'drafts';
@Injectable()
export class DraftsService extends FirestoreService<
  CreateDraftDto,
  UpdateDraftDto
> {
  constructor() {
    super(DRAFTS);
  }
  async updateStatus(id: string, draftDto: UpdateDraftDto, user: UserDto) {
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
    const api = new FirestoreService(currentDraft.document.collectionName);
    await api.update(currentDraft.document.id, currentDraft.data);
    await this.update(currentDraft.id, newDraft);
  }
}
