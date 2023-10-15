import { FirestoreService } from '@common/firestore.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateScoreMarksDto } from './dto/create-score-marks-dto';
import { CreateScoreDto } from './dto/create-score.dto';
import { UpdateScoreDto } from './dto/update-score.dto';
import { firestore } from 'src/firebase';
import { FieldValue } from 'firebase-admin/firestore';

export const SCORES = 'scores';

@Injectable()
export class ScoresService extends FirestoreService<
  CreateScoreDto,
  UpdateScoreDto
> {
  constructor() {
    super(SCORES);
  }

  async updateScore(id: string, updateDto: UpdateScoreDto, exerciseId: string) {
    try {
      if ((updateDto as any).timestamp) {
        delete (updateDto as any).timestamp;
      }
      const score = await this.findOne(id);
      if (score?.scoreHistory?.length) {
        updateDto.scoreHistory = score.scoreHistory.map((h) => {
          if (h.exerciseId === exerciseId) {
            h.totalScore = updateDto.totalScore?.percentage;
            h.application = updateDto?.application?.percentage;
            h.codingSkills = updateDto?.codingSkills?.percentage;
            h.dataAnalysis = updateDto?.dataAnalysis?.percentage;
            h.exploration = updateDto?.exploration?.percentage;
            h.scientificThinking = updateDto?.scientificThinking?.percentage;
            h.technicalSkills = updateDto?.technicalSkills?.percentage;
            h.timeDiscipline = updateDto?.timeDiscipline?.percentage;
            h.timeManagement = updateDto?.timeManagement?.percentage;
            h.duration = updateDto?.totalScore?.duration;
          }
          return h;
        });
      }
      return this.update(id, updateDto);
    } catch (error) {
      if (error.code === 5) {
        throw new NotFoundException('Resource not found');
      }
      throw error;
    }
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
