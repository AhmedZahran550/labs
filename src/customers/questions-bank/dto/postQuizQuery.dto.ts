import { IsOptional, IsString } from "class-validator";


export class PostQuizQuery {
    @IsString()
    @IsOptional()
    labId?:string
    @IsString()
    @IsOptional()
    userId?:string
}