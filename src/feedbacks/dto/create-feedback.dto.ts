import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { PageDto } from '../../common/paging/page.dto';

export enum FeedbackType {
  'bug',
  'comment',
  'rating',
}
export const FeedbackTypes = Object.values(FeedbackType).filter(
  (value) => typeof value === 'string',
);
export class CreateFeedbackDto {
  @IsString()
  @IsEnum(FeedbackType, {
    message: `invalid value, allowed are [${FeedbackTypes}]`,
  })
  type: string;
  @IsString()
  @IsNotEmpty()
  feedback: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(5)
  rate: number;

  @IsString()
  @IsNotEmpty()
  experimentId: string;

  @IsString()
  @IsNotEmpty()
  sessionId: string;
}

export class FeedbacksQuery extends PageDto {
  @IsString()
  @IsOptional()
  @IsEnum(FeedbackType, {
    message: `invalid value, allowed are [${FeedbackTypes}]`,
  })
  type?: string;
  @IsString()
  @IsOptional()
  customerId?: string;
}
