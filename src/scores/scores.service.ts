import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateScoreMarksDto } from './dto/create-score-marks-dto';
import { CreateScoreDto } from './dto/create-score.dto';
import { UpdateScoreDto } from './dto/update-score.dto';

export const SCORES = 'scores';

@Injectable()
export class ScoresService extends FirestoreService<
  CreateScoreDto,
  UpdateScoreDto
> {
  constructor() {
    super(SCORES);
  }

  async reset(scoreId: string) {
    await this.remove(scoreId);
  }
  async reassign(id: string) {
    // throw new Error('Method not implemented.');
  }
  async updateMarks(marksDto: CreateScoreMarksDto) {
    // throw new Error('Method not implemented.');
  }
}
