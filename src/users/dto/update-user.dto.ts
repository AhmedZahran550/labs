import { PickType } from '@nestjs/mapped-types';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';

export class UpdateUserDto extends PickType(CreateUserDto, [
  'displayName',
  'roles',
  'customerId',
] as const) {}
