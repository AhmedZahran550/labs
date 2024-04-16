import { Injectable, Inject } from '@nestjs/common';
import {
  CreateTicketDto,
  TicketStatus,
  TicketType,
} from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { FirestoreService } from '../common/firestore.service';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { APIOptions } from '../common/api.options';
import { CoursesService } from './../courses/courses.service';
import { NotificationsService } from './../notifications/notifications.service';
import { CreateNotificationDto } from '../notifications/dto/create-notification.dto';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { User } from '../auth/entities/user.entity';

const TICKETS = 'tickets';
const AdminSupport = 'A4eajJWhfEamVCbIPQLoY3BheDx2';
@Injectable()
export class TicketsService extends FirestoreService<
  CreateTicketDto,
  UpdateTicketDto
> {
  constructor(
    private coursesService: CoursesService,
    private notificationsService: NotificationsService,
  ) {
    super(TICKETS);
  }

  async create(createDto: CreateTicketDto, options?: APIOptions) {
    const ticket = await super.create(
      { ...createDto, status: TicketStatus.OPEN },
      options,
    );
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
  }

  async updateTicket(
    id: string,
    updateDto: UpdateTicketDto,
    user: User,
    options?: APIOptions,
  ) {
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
          timestamp: Timestamp.now()  // Append timestamp to each new message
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
}
