import { Type } from 'class-transformer';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class LocaleContentDto {
  @IsString()
  en: string;
  @IsString()
  ar: string;
}

export class SummaryDto {
  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => LocaleContentDto)
  text: LocaleContentDto;
}

export class ImageDto {
  @IsString()
  url: string;
}

export class DictionaryDetailsDto {
  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => SummaryDto)
  description: SummaryDto;

  @ValidateNested({ each: true })
  @IsArray()
  @IsOptional()
  @Type(() => ImageDto)
  images: ImageDto[];
}

export class DictionaryDto {
  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => ImageDto)
  image: ImageDto;

  @ValidateNested({ each: true })
  @IsArray()
  @IsOptional()
  @Type(() => DictionaryDetailsDto)
  details?: DictionaryDetailsDto[];
}

export class CreateComponentDto {
  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => LocaleContentDto)
  title: LocaleContentDto;

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => ImageDto)
  image: ImageDto;

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => SummaryDto)
  summary: SummaryDto;

  @ValidateNested({ each: true })
  @IsObject()
  @IsOptional()
  @Type(() => DictionaryDto)
  dictionary?: DictionaryDto;
}
