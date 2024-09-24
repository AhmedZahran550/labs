import { IsNotEmpty, IsString } from "class-validator";

export class IdObject {
    @IsString()
    @IsNotEmpty()
    id: string;
}