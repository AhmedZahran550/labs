import { IsAlphanumeric, IsObject, Length } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateKitDto } from '../../kits/dto/create-kit.dto';

export class CreateActivationDto {
  @IsObject()
  customer: {
    id: string;
  };
  @IsObject()
  user: {
    id: string;
  };
  @IsObject()
  @Type(() => CreateKitDto)
  kit: CreateKitDto;
}

export class ActivationBody {
  @IsAlphanumeric()
  @Length(8, 8, { message: 'Invalid code' })
  code: string;
}
