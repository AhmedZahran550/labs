import { CreateUserDto } from '../dto/create-user.dto';

export class User extends CreateUserDto {
  id: string;
  language: string;
  avatarType: string;
  roles: string[];
  customer: {
    id: string;
  };
}
