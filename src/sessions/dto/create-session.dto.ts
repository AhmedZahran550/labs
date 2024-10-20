import { UserDto } from "@common/models/user.model";
import { IsDate, IsOptional, IsString } from "class-validator";

export class CreateSessionDto {
  id:string;
  @IsString()
  @IsOptional()
  signInIp: string;

  @IsString()
  @IsOptional()
  userAgent: string;
  @IsDate()
  @IsOptional()
  lastActiveDate :Date;

  expiry? :number;
  user:UserDto;

}
