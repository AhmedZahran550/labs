import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsObject,
  IsString,
  ValidateNested,
} from 'class-validator';

class LanguageTranslations {
  @IsNotEmpty()
  @IsString()
  en: string;

  @IsNotEmpty()
  @IsString()
  ar: string;
}

class Common {
  @ValidateNested({ each: true })
  @IsNotEmpty()
  @Type(() => LanguageTranslations)
  settings: LanguageTranslations;

  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  missionStatement: LanguageTranslations;

  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  backBtn: LanguageTranslations;

  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  nextBtn: LanguageTranslations;

  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  selectBtn: LanguageTranslations;

  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  submitBtn: LanguageTranslations;
}

class DictionaryEntryDetails {
  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  text: LanguageTranslations;
}

class DictionaryEntry {
  @Type(() => LanguageTranslations)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  title: LanguageTranslations;

  @Type(() => DictionaryEntryDetails)
  @ValidateNested()
  @IsNotEmpty()
  details: DictionaryEntryDetails[];
}

export class CreateContentDto {
  @IsNotEmpty()
  @Type(() => Common)
  @ValidateNested({ each: true })
  common: Common;

  @IsObject()
  @IsNotEmpty()
  mainMenu: Object;

  @Type(() => DictionaryEntry)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  dictionary: DictionaryEntry[];
}
