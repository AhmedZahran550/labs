import { PickType } from '@nestjs/mapped-types';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';

export class UpdateUserDto extends PickType(CreateUserDto, [
  'firstName',
  'lastName',
  'roles',
  'customerId',
] as const) {}
