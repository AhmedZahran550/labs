import { IsNotEmpty } from 'class-validator';

export class CreateUserRolesDto {
  @IsNotEmpty()
  roles: string[];
}
