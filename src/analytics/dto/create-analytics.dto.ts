import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsIn, IsNotEmpty, IsObject, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Mode, Modes } from './analytics-enum.dto';

const types = ['action', 'screen', 'panel', 'error'];

class ExpirementData {
  @IsString()
  id: string;

  @IsOptional()
  @IsEnum(Mode, {
    message: `mode invalid value, allowed are ${Modes}`,
  })
  mode: string;
}
class PlatformInfo {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  version?: string;
}
class AppData {
  @IsString()
  @IsOptional()
  version?: string;

  @IsString()
  @IsOptional()
  platform?: string;

  @IsOptional()
  @ValidateNested()
  @IsNotEmpty()
  @Type(() => PlatformInfo)
  platformInfo: PlatformInfo;
}
export class CreateAnalyticsDto {
  @IsString()
  @IsIn(types)
  type: (typeof types)[number];

  @IsString()
  name: string;

  @ValidateNested()
  @Type(() => ExpirementData)
  @IsNotEmpty()
  @IsOptional()
  expirement?: ExpirementData;

  @ValidateNested()
  @Type(() => AppData)
  @IsNotEmpty()
  app: AppData;

  @IsOptional()
  metadata: Record<string, unknown>;
  userId: string;

  sessionId: string;
}

export class CreateAnalyticsDtoList {
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => CreateAnalyticsDto)
  items: CreateAnalyticsDto[];
}
