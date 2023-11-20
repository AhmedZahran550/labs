import { PartialType } from '@nestjs/mapped-types';
import { CreateActivationDto } from './create-Activation.dto';

export class UpdateActivationDto extends PartialType(CreateActivationDto) {}
