import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional ,IsString} from 'class-validator';
import { Experiment } from './../../experiments/entities/experiment.entity';

export class CourseLabDto extends PartialType(Experiment) {
    @IsOptional()
    @Transform(({ value }) => new Date(value))
    startDate: Date;
  
    @IsOptional()
    @Transform(({ value }) => new Date(value))
    endDate: Date;

    @IsString()
    labId: string;

    @IsOptional()
    @IsString()
    programmingType: string;

    @IsString()
    subject: string;

    @IsString()
    type: string;
    
}
export class UpdateCourseLabDto extends PartialType(CourseLabDto) {}