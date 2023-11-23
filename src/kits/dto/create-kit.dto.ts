import {
  IsAlphanumeric,
  IsBoolean,
  IsObject,
  IsOptional,
  IsString,
  Length,
 
} from 'class-validator';

export class CreateKitDto {
  @IsString()
  @IsOptional()
  id: string;
  @IsAlphanumeric()
  @Length(8, 8, { message: 'Invalid code' })
  code: string;
  @IsBoolean()
  @IsOptional()
  disabled: boolean;
  @IsObject()
  @IsOptional()
  customer: {
    id: string;
  };
}
