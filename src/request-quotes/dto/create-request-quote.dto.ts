import {
  IsString,
  IsEmail,
  IsNotEmpty,
  IsInt,
  IsPhoneNumber,
  IsOptional,
  Min,
  MinLength,
  IsDateString,
  IsEnum,
  IsUUID,
  IsISO31661Alpha2, // Or IsMongoId, etc.
} from 'class-validator';
import { Type } from 'class-transformer';

export enum SubmissionType {
  TYPE_A = 'TYPE_A',
  TYPE_B = 'TYPE_B',
  DEFAULT = 'DEFAULT',
}
export enum RequestQuoteSatus {
  OPEN = 'open',
  INPROGRESS = 'inprogress',
  CLOSED = 'closed',
}

export class CreateRequestQuoteDto {
  DocumentID: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @IsISO31661Alpha2() // --- Consider this if you use 2-letter country codes (e.g., "EG", "US")
  country: string;

  @IsOptional()
  @IsEmail()
  @IsNotEmpty()
  mail: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  fullName: string;

  // @Type() is crucial to transform the incoming string/JSON value to a number
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1) // Assuming you can't have 0 or negative kits
  kitsQuantity: number;

  @IsString()
  @IsOptional() // Makes this field optional
  @MinLength(2)
  organization?: string;

  @IsOptional()
  @IsPhoneNumber() // Validates phone numbers (e.g., +12125551234)
  // @IsPhoneNumber('EG') // You can also make it region-specific
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsOptional()
  // @IsUrl() // --- Use this if sourcePath must be a valid URL
  sourcePath?: string;

  @IsDateString() // Validates for an ISO 8601 date string (e.g., "2025-10-27T10:00:00.000Z")
  @IsOptional() // This is often set by the server, so it's good to make it optional on input
  submittedAt?: string;

  @IsEnum(SubmissionType) // Validates against the enum defined above
  @IsNotEmpty()
  type: SubmissionType;

  @IsOptional()
  @IsEnum(RequestQuoteSatus) // Validates against the enum defined above
  @IsNotEmpty()
  status: RequestQuoteSatus;
}
