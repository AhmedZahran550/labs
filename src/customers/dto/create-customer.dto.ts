import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Experiment } from 'src/experiments/entities/experiment.entity';

export class Banner {
  @IsString()
  url: string;
}
export class LabScene {
  @IsString()
  id: string;
  @IsString()
  type:  'image' | 'video';
  @IsOptional()
  @IsBoolean()
  visibility: Boolean;
  @ValidateNested({ each: true })
  @Type(() => Banner)
  media: Banner;
}

export class AdsObj {
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => LabScene)
  labScenes: LabScene[];
}

export class ExperimentOptions {
  accessibility?: Experiment['accessibility'];
  codingSkills?: Experiment['codingSkills'];
  @ValidateNested({ each: true })
  @Type(() => AdsObj) 
  ads?:AdsObj;
}
export class CreateCustomerDto {
  id: string;
  @IsString()
  name: string;

  experiment: Partial<Experiment>;

  vCode: string;

  @ValidateNested({ each: true })
  @Type(() => ExperimentOptions)
  experimentOptions?: Partial<Experiment>;
}

