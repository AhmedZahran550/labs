import { IsEmail, IsObject, IsOptional } from "class-validator";

export class TempTokenDto {

    @IsEmail()
    email: string;

    @IsOptional()
    @IsObject()
    payload: {};

    @IsOptional()
    @IsObject()
    options: {}
}