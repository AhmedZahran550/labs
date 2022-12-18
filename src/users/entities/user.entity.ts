import { CreateUserDto } from 'src/auth/dto/create-user.dto';

export class User extends CreateUserDto {
  uid: string;
  language: string;
  avatarType: string;
}
