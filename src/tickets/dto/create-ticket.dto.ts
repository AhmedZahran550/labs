import { IsEnum, IsOptional, IsString, IsObject, ValidateNested, IsArray, IsEmail } from 'class-validator';
import { Type } from 'class-transformer';
import { UserCustomer } from '../../auth/dto/create-user.dto';
import { Timestamp } from 'src/firebase';
import { Ticket } from 'src/database/entities/tickets.entity';
import { User } from 'src/database/entities/user.entity';
import { IdObject } from '../../common/models/IdObject.model';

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
  user: User; // User ID who changed the status or added the message
  ticket: Ticket; // User ID who changed the status or added the message

}

export class CreateTicketDto {
  @IsOptional()
  @IsString()
  id: string;

  @IsEnum(TicketType)
  type: TicketType;

  @IsString()
  description: string;

  @IsString()
  subject: string;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => IdObject)
  course?: IdObject;

  @IsOptional()
  attachment?: {
    url: string;
  };

  @IsOptional()
  @IsEnum(TicketStatus)
  status: TicketStatus;

  @IsEnum(TicketPriority)
  priority: TicketPriority;

}
