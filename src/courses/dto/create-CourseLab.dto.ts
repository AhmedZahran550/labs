import { PartialType } from '@nestjs/mapped-types';
import { Experiment } from './../../experiments/entities/experiment.entity';

export class CourseLabDto extends PartialType(Experiment) {}