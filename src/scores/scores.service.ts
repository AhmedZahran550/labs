import { FirebaseService } from '@common/firebase.service';
import { Injectable } from '@nestjs/common';
import { CreateScoreDto } from './dto/create-score.dto';
import { UpdateScoreDto } from './dto/update-score.dto';

export const SCORES = 'scores';

@Injectable()
export class ScoresService extends FirebaseService<
  CreateScoreDto,
  UpdateScoreDto
> {
  constructor() {
    super(SCORES);
  }
}
