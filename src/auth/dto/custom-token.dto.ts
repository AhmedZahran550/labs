import { IsEmail, IsString } from "class-validator";

export class CustomTokenDto {
    @IsString()
    tempToken: string;
}