import { CreateUserDto } from 'src/auth/dto/create-user.dto';

export class User extends CreateUserDto {
  uid: string;
  id: string;
  language: string;
  avatarType: string;
  roles: string[];
  customer: {
    id: string;
  };
}
