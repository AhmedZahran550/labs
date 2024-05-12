import { IsEnum, IsOptional, IsString, IsObject, ValidateNested, IsArray, IsEmail } from 'class-validator';
import { Type } from 'class-transformer';
import { UserCustomer } from '../../auth/dto/create-user.dto';
import { Timestamp } from 'firebase-admin/firestore';

// Enum to represent different ticket types
export enum TicketType {
  AUTH = 'AUTH',
  SIMULATION = 'SIMULATION',
  CONTENT = 'CONTENT',
  COURSE = 'COURSE',
  GRADING = 'GRADING',
  NEW = 'NEW',
  OTHER = 'OTHER',
}
// Define your ticket types here

// DTO for representing the user associated with the ticket
class TicketUserDto {
  id: string;

  displayName: string;

  email?: string;

  gender?: string;

  type?: string;

  customer: UserCustomer;
}

// Enum to represent the possible ticket statuses
export enum TicketStatus {
  OPEN = 'open',
  RESOLVED = 'resolved',
  ESCALATED = 'escalated',
  // Add other statuses as needed
}
export enum TicketPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

// DTO for representing a message related to a ticket
export class TicketMessageDto {
  @IsString()
  content: string;

  user: TicketUserDto; // User ID who changed the status or added the message

  timestamp: Timestamp;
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

  @IsString()
  subject: string;

  @IsOptional()
  course?: {
    id: string;
  };

  @IsOptional()
  attachment?: {
    url: string;
  };

  user: TicketUserDto;

  @IsEnum(TicketStatus)
  @IsString()
  @IsOptional()
  status: TicketStatus;

  @IsEnum(TicketPriority)
  @IsString()
  priority: TicketPriority;

  @IsArray()
  @IsOptional()
  @Type(() => TicketMessageDto)
  @ValidateNested()
  messages: TicketMessageDto[];
}
