import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from 'class-validator';

class ScoreQuestion {
  @IsString()
  id: string;
  @IsNumber()
  mark: number;
}

export class CreateScoreMarksDto {
  @ValidateNested({ each: true })
  @IsArray()
  @IsNotEmpty()
  @Type(() => ScoreQuestion)
  backgroundInfo: ScoreQuestion[];

  @ValidateNested({ each: true })
  @IsArray()
  @IsNotEmpty()
  @Type(() => ScoreQuestion)
  graphAnalysis: ScoreQuestion[];

  @ValidateNested({ each: true })
  @IsArray()
  @IsNotEmpty()
  @Type(() => ScoreQuestion)
  excercise: ScoreQuestion[];

  @ValidateNested({ each: true })
  @IsArray()
  @IsNotEmpty()
  @Type(() => ScoreQuestion)
  hybothesis: ScoreQuestion[];
}
