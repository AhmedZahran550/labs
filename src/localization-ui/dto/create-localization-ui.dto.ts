import { IsNotEmpty, IsString, ValidateNested } from 'class-validator';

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
  settings: LanguageTranslations;
  @ValidateNested({ each: true })
  @IsNotEmpty()
  missionStatement: LanguageTranslations;
  @ValidateNested({ each: true })
  @IsNotEmpty()
  backBtn: LanguageTranslations;
  @ValidateNested({ each: true })
  @IsNotEmpty()
  nextBtn: LanguageTranslations;
  @ValidateNested({ each: true })
  @IsNotEmpty()
  selectBtn: LanguageTranslations;
  @ValidateNested({ each: true })
  @IsNotEmpty()
  submitBtn: LanguageTranslations;
}

class DictionaryEntryDetails {
  @ValidateNested({ each: true })
  @IsNotEmpty()
  text: LanguageTranslations;
}

class DictionaryEntry {
  @IsNotEmpty()
  @IsString()
  title: string;

  @ValidateNested()
  @IsNotEmpty()
  details: DictionaryEntryDetails[];
}

export class CreateLocalizationUiDto {
  @ValidateNested({ each: true })
  @IsNotEmpty()
  common: Common;

  @ValidateNested({ each: true })
  @IsNotEmpty()
  dictionary: DictionaryEntry[];
}
