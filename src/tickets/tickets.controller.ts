import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { User } from './../auth/entities/user.entity';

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
        name: user.displayName,
        customer: { id: user?.customer?.id },
      },
    });
  }

  @Get()
  findAll() {
    return this.ticketsService.findAll();
  }
 
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTicketDto: UpdateTicketDto,
    @AuthUser() user: User,
  ) {
    return this.ticketsService.updateTicket(id, updateTicketDto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ticketsService.remove(id);
  }
}
