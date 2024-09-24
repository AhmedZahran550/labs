import { IsEnum, IsOptional, IsString } from "class-validator";
import { UserDto } from "../../common/models/user.model";

// GET: /api/leaderboard?exp=ph_1&mode=excercise&level=course&sortBy=[total|appliedLearning|criticalThinking|...]
export enum LeaderboardLevel {
    COURSE='course',
    SCHOOL='school',
    COUNTRY='country',
    REGION = 'region',
    GLOBAL = 'global'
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
    exercise='exercise',
    virtual='virtual',
    test='test',
    accessibility='accessibility'
}

export class leaderboardQueryDto {
    @IsOptional()
    @IsString()
    exp: string;

    @IsOptional()
    @IsString()
    courseId: string;

    @IsOptional()
    @IsEnum(LeaderboardMode)
    mode: LeaderboardMode;

    @IsOptional()
    @IsEnum(LeaderboardSortBy)
    sortBy: LeaderboardSortBy = LeaderboardSortBy.TOTAL;

    @IsOptional()
    @IsEnum(LeaderboardLevel)
    level: LeaderboardLevel;

    user: UserDto;
}