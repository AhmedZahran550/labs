import { IsArray, IsString, IsUUID } from 'class-validator';

export class AddLabsDto {
  @IsArray()
  @IsString({ each: true })
  labIds: string[];
}
