import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../auth/entities/user.entity';
import { APIOptions } from '../common/api.options';
import { FirestoreService } from '../common/firestore.service';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto';
import { CoursesService } from './../courses/courses.service';
import { NotificationsService } from './../notifications/notifications.service';
import { CreateTicketDto, TicketMessageDto, TicketStatus, TicketType } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Timestamp } from 'src/firebase';
import { FieldValue } from 'firebase-admin/firestore';

const TICKETS = 'tickets';
const AdminSupport = 'A4eajJWhfEamVCbIPQLoY3BheDx2';
@Injectable()
export class TicketsService extends FirestoreService<CreateTicketDto, UpdateTicketDto> {
  constructor(
    private coursesService: CoursesService,
    private notificationsService: NotificationsService,
  ) {
    super(TICKETS);
  }

  async create(createDto: CreateTicketDto, options?: APIOptions) {
    try {
      const ticket = await super.create({ ...createDto, status: TicketStatus.OPEN }, options);
      // send a notification to the user that his ticket is send to the support time or to his teacher
      this.notificationsService.create({
        user: createDto?.user,
        title: 'your Issue ticket is opened',
        url: `tickets/${ticket.id}`,
        content: createDto.subject,
      });
      const notification: CreateNotificationDto = {
        user: {
          id: AdminSupport,
        },
        title: `New Ticket Created of type : "${createDto.type}"`,
        url: `tickets/${ticket.id}`,
        content: createDto.subject,
      };

      this.notificationsService.create(notification);
      return ticket;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async updateTicket(id: string, updateDto: UpdateTicketDto, user: User, options?: APIOptions) {
    const ticket = await super.findOne(id);
    console.log(updateDto);
    const updated = await super.update(id, { ...updateDto }, options);

    if (updateDto?.status === TicketStatus.ESCALATED) {
      this.notificationsService.create({
        user: {
          id: AdminSupport,
        },
        title: `Escalated Issue from ${user?.name}`,
        url: `tickets/${ticket.id}`,
        content: updateDto?.messages[0]?.content ?? ticket.type,
      });
    }
    this.notificationsService.create({
      user: ticket?.user,
      title: 'ticket update',
      url: `tickets/${ticket.id}`,
      content: `your ticket is updated `,
    });
    return updated;
  }

  async addMessage(ticketId: string, ticketMessageDto: TicketMessageDto) {
    const ticket = await this.findOne(ticketId);
    if (ticket) {
      if (ticket.status === TicketStatus.RESOLVED) {
        throw Error('can not reply on a resolved ticket');
      }
      const timestamp = Timestamp.now();
      const serializeObject = JSON.parse(JSON.stringify(ticketMessageDto));
      await this.update(ticketId, {
        messages: FieldValue.arrayUnion({ ...serializeObject, timestamp }) as any,
      });
      const notification: CreateNotificationDto = {
        user: ticket.user,
        title: ' New reply',
        url: `tickets/${ticket.id}`,
        content: `Ticket has New reply`,
      };
      if (ticket.user.id === ticketMessageDto.user.id) {
        notification.customer = ticket.user.customer;
        delete notification.user;
      }
      await this.notificationsService.create(notification);
      return { ...ticket };
    }
    throw new NotFoundException('Ticket not found');
  }

  mapper(doc: FirebaseFirestore.DocumentSnapshot<FirebaseFirestore.DocumentData>): CreateTicketDto {
    try {
      const data = super.mapper(doc);
      const messages = data.messages?.map((message, index) => {
        console.log(index, message?.timestamp.toDate());
        (message as any).createdAt = message.timestamp?.toDate();
        delete (message as any).timestamp;
        return message;
      });
      return { ...data, messages };
    } catch (error) {
      return super.mapper(doc);
    }
  }
}
