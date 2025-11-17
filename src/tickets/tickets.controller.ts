import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto, TicketMessageDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { UserDto } from '../common/models/user.model';
import { APIOptions } from '../common/api.options';
import { Timestamp } from 'firebase-admin/firestore';
import { FirestoreService } from '@common/firestore.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Ticket, TicketStatus } from 'src/database/entities/tickets.entity';
import { FindOptionsWhere, In } from 'typeorm';
import { QueryOptions } from 'src/database/query-options';

@Roles(Role.ADMIN)
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  create(@Body() createTicketDto: CreateTicketDto, @AuthUser() user: UserDto) {
    return this.ticketsService.createTicket(
      {
        ...createTicketDto,
        createdBy: user.id,
      } as any,
      user,
    );
  }

  @Patch(':ticketId/conversation')
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  addMessage(
    @Param('ticketId') ticketId: string,
    @Body() createTicketMessageDto: TicketMessageDto,
    @AuthUser() user: UserDto,
  ) {
    return this.ticketsService.addMessage(
      ticketId,
      {
        ...createTicketMessageDto,
        createdBy: user.id,
      } as any,
      user,
    );
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  @Get()
  findAll(@AuthUser() user: UserDto, @Paginate() query: QueryOptions) {
    const options = this.getFiltersByRole(user);
    return this.ticketsService.findAll({ ...query, where: options });
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id, { relations: ['user', 'messages', 'course'] });
  }

  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTicketDto: UpdateTicketDto, @AuthUser() user: UserDto) {
    return this.ticketsService.updateTicket(id, updateTicketDto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ticketsService.delete(id);
  }

  getFiltersByRole(user: UserDto) {
    if (user.roles.includes(Role.ADMIN)) {
      return null; // Return null to indicate no filtering is needed for admins
    }
    if (user.roles.includes(Role.LEARNER) || user.roles.includes(Role.INSTRUCTOR)) {
      return {
        user: { id: user.id },
      } as FindOptionsWhere<Ticket>;
    }
    if (user.roles.includes(Role.LMS_ADMIN)) {
      return {
        user: { customer: { id: user.customer.id } },
      } as FindOptionsWhere<Ticket>;
    }
    // Return null or any default option if the role is not recognized
    return null;
  }
}
