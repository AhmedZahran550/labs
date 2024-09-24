import { Type } from "class-transformer";
import { IsArray, IsEmail, IsOptional, IsString, ValidateNested } from "class-validator";
// export class LicenseExperiment {
//     @IsString()
//     id: string;
//     @IsString()
//     name: string;
//     @IsString()
//     subject:string;
//     @IsString()
//     type:string;   
//   }
export class CreateLicenseDto {
    @IsArray()
    experiments: string[];
    
    @IsString()
    name: string;

    @IsString()
    country:string;
    @IsEmail()
    email:string;
    @IsString()
    phoneNumber:string;

    @IsOptional()
    @IsString()
    contactName:string;
}
