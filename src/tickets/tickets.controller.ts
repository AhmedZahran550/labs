import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto, TicketMessageDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { User } from './../auth/entities/user.entity';
import { APIOptions } from '../common/api.options';
import { Timestamp } from 'firebase-admin/firestore';
import { FirestoreService } from '@common/firestore.service';

@Roles(Role.ADMIN)
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  create(@Body() createTicketDto: CreateTicketDto, @AuthUser() user: User) {
    return this.ticketsService.create({
      ...createTicketDto,
      user: {
        id: user.id,
        email: user.email,
        type: user.roles[0],
        gender: (user as any).gender,
        displayName: user.displayName ?? user.firstName,
        customer: { id: user?.customer?.id },
      },
    });
  }

  @Patch(':ticketId/conversation')
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  addMessage(
    @Param('ticketId') ticketId: string,
    @Body() createTicketMessageDto: TicketMessageDto,
    @AuthUser() user: User,
  ) {
    return this.ticketsService.addMessage(ticketId, {
      ...createTicketMessageDto,
      user: {
        id: user.id,
        email: user.email,
        type: user.roles[0],
        gender: (user as any).gender,
        displayName: user.displayName ?? user.firstName,
        customer: { id: user?.customer?.id },
      },
    });
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  @Get()
  findAll(@AuthUser() user: User) {
    const options = this.getFiltersByRole(user);
    return this.ticketsService.findAll(options);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id);
  }

  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTicketDto: UpdateTicketDto, @AuthUser() user: User) {
    return this.ticketsService.updateTicket(id, updateTicketDto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ticketsService.remove(id);
  }

  getFiltersByRole(user: User) {
    if (user.roles.includes(Role.ADMIN)) {
      return null; // Return null to indicate no filtering is needed for admins
    }

    if (user.roles.includes(Role.LEARNER) || user.roles.includes(Role.INSTRUCTOR)) {
      return {
        filters: [{ field: 'user.id', value: user?.id }],
      } as APIOptions;
    }

    if (user.roles.includes(Role.LMS_ADMIN)) {
      return {
        filters: [{ field: 'user.customer.id', value: user.customer.id }],
      } as APIOptions;
    }

    // Return null or any default option if the role is not recognized
    return null;
  }
}
