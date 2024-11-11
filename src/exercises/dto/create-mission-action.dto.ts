import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, ValidateNested } from 'class-validator';

export enum MissionStatus {
  START = 'start_mission',
  END = 'end_mission',
  ADD_ACTION = 'add_action',
}

// Define the structure of the action object
class ActionDto {
  @IsString()
  id: string;
}

export class CreateMissionActionDto {
  @IsString()
  missionId: string;

  @IsEnum(MissionStatus, { message: 'Invalid mission status' })
  status: MissionStatus;

  @IsOptional()
  @ValidateNested() // Validate the nested action object
  @Type(() => ActionDto) // Transform the nested object to ActionDto
  action?: ActionDto;
}
