import { Type } from 'class-transformer';
import {
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class Version {
  @IsString()
  hard: string;
  @IsOptional()
  @IsString()
  soft?: string;
}

export class Installer {
  @IsString()
  fileName: string;
  @IsString()
  upgradeUrl?: string;
}
export class CreateClientDto {
  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => Version)
  version: Version;

  @ValidateNested({ each: true })
  @IsObject()
  @Type(() => Installer)
  installer: Installer;

  
  id ?: string ;

}

