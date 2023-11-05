import { FirestoreService } from '@common/firestore.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateScoreMarksDto } from './dto/create-score-marks-dto';
import { CreateScoreDto, ScoreHistory } from './dto/create-score.dto';
import { UpdateScoreDto } from './dto/update-score.dto';
import { firestore, Timestamp } from 'src/firebase';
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
  async setScore(id: string, createDto: CreateScoreDto, calcScore: any) {
    const timestamp = Timestamp.now();
    const serializedObj = JSON.parse(JSON.stringify(createDto));
    const scoreHistoryItem: ScoreHistory = {
      exerciseId: calcScore?.exercise?.id,
      totalScore: calcScore?.totalScore?.percentage,
      application: calcScore?.application?.percentage,
      codingSkills: calcScore?.codingSkills?.percentage,
      dataAnalysis: calcScore?.dataAnalysis?.percentage,
      exploration: calcScore?.exploration?.percentage,
      scientificThinking: calcScore?.scientificThinking?.percentage,
      technicalSkills: calcScore?.technicalSkills?.percentage,
      timeDiscipline: calcScore?.timeDiscipline?.percentage,
      timeManagement: calcScore?.timeManagement?.percentage,
      duration: calcScore?.totalScore.duration,
      timestamp: calcScore?.timestamp,
      mode: calcScore?.exercise?.mode,
    };
    await this.collection.doc(id).set({
      ...serializedObj,
      scoreHistory: FieldValue.arrayUnion({
        ...scoreHistoryItem,
      }),
      timestamp,
    });
    return { ...createDto, id, timestamp };
  }

  async updateScore(
    updateDto: UpdateScoreDto,
    calcScore: any,
    score: CreateScoreDto,
  ) {
    try {
      if ((updateDto as any).timestamp) {
        delete (updateDto as any).timestamp;
      }
      const scoreHistoryItem: ScoreHistory = {
        exerciseId: calcScore?.exercise?.id,
        totalScore: calcScore?.totalScore?.percentage,
        application: calcScore?.application?.percentage,
        codingSkills: calcScore?.codingSkills?.percentage,
        dataAnalysis: calcScore?.dataAnalysis?.percentage,
        exploration: calcScore?.exploration?.percentage,
        scientificThinking: calcScore?.scientificThinking?.percentage,
        technicalSkills: calcScore?.technicalSkills?.percentage,
        timeDiscipline: calcScore?.timeDiscipline?.percentage,
        timeManagement: calcScore?.timeManagement?.percentage,
        duration: calcScore?.totalScore.duration,
        mode: calcScore?.exercise?.mode,
      };
      const serializedObj = JSON.parse(JSON.stringify(updateDto));
      const index = score?.scoreHistory?.findIndex(
        (s) => s.exerciseId === scoreHistoryItem.exerciseId,
      );
      if (index === -1 || !score?.scoreHistory?.length) {
        await this.collection.doc(score.id).update({
          ...serializedObj,
          scoreHistory: FieldValue.arrayUnion({
            ...scoreHistoryItem,
          }),
        });
      } else {
        score.scoreHistory[index] = {
          ...score.scoreHistory[index],
          ...scoreHistoryItem,
        };
        await this.collection.doc(score.id).update({
          ...serializedObj,
          scoreHistory: score.scoreHistory,
        });
      }
      return { ...updateDto, id: score.id };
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
