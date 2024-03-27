import { IsEnum, IsString } from "class-validator";
import { User } from "src/auth/entities/user.entity";

// GET: /api/leaderboard?exp=ph_1&mode=excercise&level=course&sortBy=[total|appliedLearning|criticalThinking|...]
export enum LeaderboardLevel {
    course,
    school,
    country
}

export enum LeaderboardSortBy {
    total,
    appliedLearning,
    criticalThinking,
}

export enum LeaderboardMode {
    excercise
}

export class leaderboardQueryDto {
    @IsString()
    exp: string;

    @IsString()
    courseId: string;

    @IsEnum(LeaderboardMode)
    mode: LeaderboardMode;

    @IsEnum(LeaderboardSortBy)
    sortBy: LeaderboardSortBy = LeaderboardSortBy.total;

    @IsEnum(LeaderboardLevel)
    level: LeaderboardLevel = LeaderboardLevel.course;

    user: User;
}