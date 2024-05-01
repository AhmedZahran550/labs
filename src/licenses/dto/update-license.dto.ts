import { PartialType } from '@nestjs/mapped-types';
import { CreateLicenseDto } from './create-license.dto';
import { IsBoolean, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class UpdateLicenseDto {
    id: string;
    @IsOptional()
    @IsBoolean()
    disabled: boolean;

    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(100)
    maxActiveLicenses: number;
}
