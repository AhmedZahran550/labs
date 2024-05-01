import { Type } from "class-transformer";
import { IsArray, IsEmail, IsOptional, IsString, ValidateNested } from "class-validator";
export class LicenseExperiment {
    @IsString()
    id: string;
    @IsString()
    name: string;
    @IsString()
    subject:string;
    @IsString()
    type:string;   
  }
export class CreateLicenseDto {
    @ValidateNested({ each: true })
    @IsArray()
    @Type(() => LicenseExperiment)
    experiments: LicenseExperiment[];
    
    @IsOptional()
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    customerName: string;

    @IsString()
    country:string;
    @IsEmail()
    email:string;
    @IsString()
    phoneNumber:string;

    @IsString()
    contactName:string;
}
