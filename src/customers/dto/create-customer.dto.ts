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

export const keys = [

]
export class Banner {
  @IsString()
  url: string;
}

export class BannerData {
  @ValidateNested({ each: true })
  @Type(() => Banner)
  banner1: Banner;

  @ValidateNested({ each: true })
  @Type(() => Banner)
  @IsOptional()
  banner2: Banner;

  @ValidateNested({ each: true })
  @Type(() => Banner)
  @IsOptional()
  banner3: Banner;

  @IsOptional()
  @IsNumber()
  duration: number;
}
export class LabScene {
  @IsString()
  @IsIn(keys, { message: "Invalid id" })
  id: string;
  @IsOptional()
  @IsBoolean()
  visibility: Boolean;
  @ValidateNested({ each: true })
  @Type(() => Banner)
  image: Banner;
}

export class AdsObj {
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => LabScene)
  labScenes: LabScene[];

  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => Scene)
  scenes: Scene[];
}
export class Scene {
  @IsNumber()
  'afterStep': number;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => BannerData)
  tvBanners: BannerData;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => BannerData)
  wallBanners: BannerData;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => BannerData)
  windowBanners: BannerData;
}
export class CustomerConfiguration {
  accessibility?: Experiment['accessibility'];
  codingSkills?: Experiment['codingSkills'];
  @ValidateNested({ each: true })
  @Type(() => AdsObj)
  ads: AdsObj;
}
export class CreateCustomerDto {
  id: string;
  @IsString()
  name: string;

  experiment: Partial<Experiment>;

  vCode: string;
  
  @ValidateNested({ each: true })
  @Type(() => CustomerConfiguration)
  customerConfiguration?:CustomerConfiguration;
}

