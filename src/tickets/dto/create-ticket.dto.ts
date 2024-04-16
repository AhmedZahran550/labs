import {
  IsEnum,
  IsOptional,
  IsString,
  IsObject,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UserCustomer } from '../../auth/dto/create-user.dto';

// Enum to represent different ticket types
export enum TicketType {
  COURSE_ISSUE = 'courseIssue',
  SYSTEM_BUG = 'bug',
}
// Define your ticket types here

// DTO for representing the user associated with the ticket
class TicketUserDto {
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  name: string;

  @Type(() => UserCustomer)
  @IsObject()
  @IsOptional()
  customer: UserCustomer;
}

// Enum to represent the possible ticket statuses
export enum TicketStatus {
  OPEN = 'open',
  RESOLVED = 'resolved',
  ESCALATED = 'escalated',
  // Add other statuses as needed
}

// DTO for representing a message related to a ticket
export class TicketMessageDto {
  @IsString()
  content: string;

  @IsEnum(TicketStatus)
  @IsString()
  status: TicketStatus;

  @Type(() => TicketUserDto)
  @ValidateNested()
  user: TicketUserDto; // User ID who changed the status or added the message

  timestamp: any;
}

export class CreateTicketDto {
  @IsString()
  @IsOptional()
  id: string;

  @IsEnum(TicketType)
  @IsString()
  type: TicketType;

  @IsString()
  description: string;

  @IsOptional()
  course?: {
    id: string;
  };

  @IsOptional()
  attachment?: {
    url: string;
  };

  @Type(() => TicketUserDto)
  @ValidateNested()
  @IsOptional()
  user: TicketUserDto;

  @IsEnum(TicketStatus)
  @IsString()
  @IsOptional()
  status: TicketStatus;

  @IsArray()
  @IsOptional()
  @Type(() => TicketMessageDto)
  @ValidateNested()
  messages: TicketMessageDto[];
}
