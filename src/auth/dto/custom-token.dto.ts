import { IsEmail } from "class-validator";

export class CustomTokenDto {
    @IsEmail()
    email: string;
}