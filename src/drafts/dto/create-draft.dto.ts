import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export enum DraftStatus {
  new = 'new',
  apporved = 'approved',
  rejected = 'rejected',
}

export const DraftStatusList = Object.values(DraftStatus).filter(
  (value) => typeof value === 'string',
);

export class DraftDocument {
  @IsString()
  @IsNotEmpty()
  collectionName: string;

  @IsString()
  @IsNotEmpty()
  id: string;
}
export class CreateDraftDto {
  id: string;
  @IsOptional()
  @IsEnum(DraftStatus, {
    message: `Status invalid value, allowed are ${DraftStatusList}`,
  })
  status: DraftStatus;

  @ValidateNested({ each: true })
  @Type(() => DraftDocument)
  @IsOptional()
  document: DraftDocument;

  @IsObject()
  @IsNotEmpty()
  data: any;
}
