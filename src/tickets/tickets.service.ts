import { Injectable, NotFoundException } from '@nestjs/common';
import { FieldValue } from 'firebase-admin/firestore';
import { User } from '../auth/entities/user.entity';
import { APIOptions } from '../common/api.options';
import { FirestoreService } from '../common/firestore.service';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto';
import { CoursesService } from './../courses/courses.service';
import { NotificationsService } from './../notifications/notifications.service';
import { CreateTicketDto, TicketMessageDto, TicketStatus, TicketType } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

const TICKETS = 'tickets';
const AdminSupport = 'A4eajJWhfEamVCbIPQLoY3BheDx2';
@Injectable()
export class TicketsService extends FirestoreService<CreateTicketDto, UpdateTicketDto> {
  async addMessage(ticketId: string, ticketMessageDto: TicketMessageDto) {
    const ticket = await this.findOne(ticketId);
    if (ticket) {
      const messages = ticket.messages || [];
      messages.push({ ...ticketMessageDto, timestamp: this.getTimestamp() });
      await this.update(ticketId, { messages });
      await this.notificationsService.create({
        user: ticket?.user,
        title: 'ticket Status update',
        url: `tickets/${ticket.id}`,
        content: `ticket status is updated to ${ticketMessageDto?.status} by ${ticket.user?.name}`,
      });
      return { ...ticket, messages };
    }
    throw new NotFoundException('Ticket not found');
  }
  constructor(
    private coursesService: CoursesService,
    private notificationsService: NotificationsService,
  ) {
    super(TICKETS);
  }

  async create(createDto: CreateTicketDto, options?: APIOptions) {
    let messages = [];
    try {
      if (createDto.messages) {
        messages = createDto.messages.map((message) => ({
          ...message,
          timestamp: this.getTimestamp(),
        }));
      }
      const ticket = await super.create({ ...createDto, status: TicketStatus.OPEN, messages }, options);
      // send a notification to the user that his ticket is send to the support time or to his teacher
      this.notificationsService.create({
        user: createDto?.user,
        title: 'your Issue ticket is opened',
        url: `tickets/${ticket.id}`,
        content: createDto.description,
      });
      let notification: CreateNotificationDto;
      if (createDto.type === TicketType.COURSE_ISSUE && createDto?.course?.id) {
        const course = await this.coursesService.findOne(createDto.course.id);
        notification = {
          user: course?.user,
          title: 'student Course Issue',
          url: `tickets/${ticket.id}`,
          content: createDto.description,
        };
      } else {
        notification = {
          user: {
            id: AdminSupport,
          },
          title: createDto.type,
          url: `tickets/${ticket.id}`,
          content: createDto.description,
        };
      }
      this.notificationsService.create(notification);
      return ticket;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async updateTicket(id: string, updateDto: UpdateTicketDto, user: User, options?: APIOptions) {
    const ticket = await super.findOne(id);

    const updated = await super.update(
      id,
      {
        ...updateDto,
        messages: FieldValue.arrayUnion({
          content: updateDto?.messages[0].content,
          user: {
            id: user?.id,
            displayName: user?.name,
            customer: {
              id: user?.customer?.id,
            },
          },
          status: updateDto?.messages[0].status ?? updateDto?.status,
        }) as any,
      },
      options,
    );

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
    if (ticket?.messages?.length) {
      ticket.messages.map((message) =>
        this.notificationsService.create({
          user: message?.user,
          title: 'ticket Status update',
          url: `tickets/${ticket.id}`,
          content: `ticket status is updated to ${updateDto?.status} by ${user?.name}`,
        }),
      );
    }
    this.notificationsService.create({
      user: ticket?.user,
      title: 'ticket Status update',
      url: `tickets/${ticket.id}`,
      content: `your ticket status is updated to ${updateDto?.status} by ${user?.name}`,
    });
    return updated;
  }

  mapper(doc: FirebaseFirestore.DocumentSnapshot<FirebaseFirestore.DocumentData>): CreateTicketDto {
    try {
      const data = super.mapper(doc);
      const messages = data.messages?.map((message) => ({
        ...message,
        timestamp: this.fromTimestamp(message.timestamp),
      }));
      return { ...data, messages };
    } catch (error) {
      return super.mapper(doc);
    }
  }
}
