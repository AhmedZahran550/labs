import { Injectable } from '@nestjs/common';
import { CreateLeaderboardDto } from './dto/create-leaderboard.dto';
import { UpdateLeaderboardDto } from './dto/update-leaderboard.dto';
import { FirestoreService } from '../common/firestore.service';

const CLASSES = 'leaderboards';
export class LeaderboardsService extends FirestoreService<
CreateLeaderboardDto,
UpdateLeaderboardDto
> {
  constructor() {
    super(CLASSES);
  }
}
