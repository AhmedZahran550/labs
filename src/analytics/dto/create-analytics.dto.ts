import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { User } from 'src/users/entities/user.entity';
import { EventName, EventNames, Mode, Modes } from './analytics-enum.dto';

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
class AppData {
  @IsString()
  version: string;

  @IsString()
  platform: string;
}
export class CreateAnalyticsDto {
  @IsString()
  @IsIn(types)
  type: typeof types[number];

  @IsEnum(EventName, {
    message: `Invalid name, allowed are ${EventNames}`,
  })
  name: string;

  @ValidateNested()
  @Type(() => ExpirementData)
  @IsNotEmpty()
  expirement: ExpirementData;

  @ValidateNested()
  @Type(() => AppData)
  @IsNotEmpty()
  app: AppData;

  @IsOptional()
  metadata: Record<string, unknown>;

  userId: string;
}
