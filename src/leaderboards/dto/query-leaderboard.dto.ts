import { IsEnum, IsString } from "class-validator";
import { User } from "src/auth/entities/user.entity";

// GET: /api/leaderboard?exp=ph_1&mode=excercise&level=course&sortBy=[total|appliedLearning|criticalThinking|...]
export enum LeaderboardLevel {
    COURSE='course',
    SCHOOL='school',
    COUNTRY='country'
}

export enum LeaderboardSortBy {
    TOTAL='total',
    scientificThinking='criticalThinking',
    exploration='exploration',
    timeManagement='timeManagement',
    dataAnalysis='dataAnalysis',
    technicalSkills='technicalSkills',
    appliedLearning='appliedLearning',
    discipline='discipline',
    problemSolvingAndCoding='problemSolvingAndCoding',
}

export enum LeaderboardMode {
    excercise,
    virtual,
    assessment,
    accessiblity
}

export class leaderboardQueryDto {
    @IsString()
    exp: string;

    @IsString()
    courseId: string;

    @IsEnum(LeaderboardMode)
    mode: LeaderboardMode;

    @IsEnum(LeaderboardSortBy)
    sortBy: LeaderboardSortBy = LeaderboardSortBy.TOTAL;

    @IsEnum(LeaderboardLevel)
    level: LeaderboardLevel = LeaderboardLevel.COURSE;

    user: User;
}