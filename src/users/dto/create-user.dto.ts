import { IsIn, IsOptional } from 'class-validator';

const languages = ['en', 'ar'];
export class CreateUserDto {
  @IsOptional()
  id: string;
  @IsIn(languages)
  language: typeof languages[number];
  avatarType: string;

  preferences: {
    skipTutorial: boolean;
  };
}
