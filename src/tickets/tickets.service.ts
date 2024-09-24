import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { UserDto } from '../common/models/user.model';
import { CreateTicketDto, TicketMessageDto, TicketStatus, TicketType } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { DBService } from 'src/database/db.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Ticket } from 'src/database/entities/tickets.entity';
import { DataSource, In, QueryRunner, Repository } from 'typeorm';
import { Message } from 'src/database/entities/ticketMessage.entity';
import { v4 as uuid } from 'uuid';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';
import { Notification, NotificationType } from 'src/database/entities/notification.entity';
import { handleError } from 'src/database/db.errors';
import { User } from 'src/database/entities/user.entity';
import { UsersService } from 'src/users/users.service';

export const TICKETS_PAGINATION_CONFIG: QueryConfig<Ticket> = {
  sortableColumns: ['createdAt'],
  relations: ['user', 'course'],
  filterableColumns: {
    createdBy: [FilterOperator.EQ],
    email: [FilterOperator.ILIKE],
    type: [FilterOperator.EQ],
  },
  defaultSortBy: [['createdAt', 'DESC']],
};
const AdminSupports = ['mBdGufvcOLZFJTE4ujRFggHLxrS2', 'QJeh3dXeAXMjyyh2doMiEO5c37p2'];
@Injectable()
export class TicketsService extends DBService<Ticket, CreateTicketDto, UpdateTicketDto> {
  constructor(
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
    private userServices: UsersService,
    private dataSource: DataSource,
  ) {
    super(ticketsRepository, TICKETS_PAGINATION_CONFIG);
  }

  async createTicket(createDto: CreateTicketDto, user: UserDto) {
    const admin = await this.userServices.findOneBy({ where: { id: In(AdminSupports) } });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      console.log(admin);

      const courseId = createDto?.course?.id;
      delete createDto.course;
      const ticket = await queryRunner.manager.save(Ticket, {
        id: uuid(),
        ...createDto,
        status: TicketStatus.OPEN,
        user: { id: user.id },
        course: { id: courseId },
      } as any);

      // send a notification to the user that his ticket is send to the support time or to his teacher
      await queryRunner.manager.save(Notification, {
        id: uuid(),
        createdBy: user.id,
        user,
        title: 'your Issue ticket is opened',
        url: `tickets/${ticket.id}`,
        type: NotificationType.TICKET_ASSIGNMENT,
        content: createDto.subject,
      } as any);
      const notification = {
        id: uuid(),
        createdBy: user.id,
        user: {
          id: admin?.id,
        },
        title: `New Ticket Created of type : "${createDto.type}"`,
        url: `tickets/${ticket.id}`,
        type: NotificationType.TICKET_ASSIGNMENT,
        content: createDto.subject,
      };
      await queryRunner.manager.save(Notification, notification);
      await queryRunner.commitTransaction();
      return ticket;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleError(error);
    } finally {
      await queryRunner.release();
    }
  }

  async updateTicket(id: string, updateDto: UpdateTicketDto, user: UserDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const admins = await queryRunner.manager.findBy(User, { id: In(AdminSupports) });
      const admin = admins.length > 0 ? admins[0] : null;
      const ticket = await queryRunner.manager.findOneBy(Ticket, { id });
      const updated = await queryRunner.manager.update(Ticket, id, updateDto);
      if (updateDto?.status === TicketStatus.ESCALATED) {
        await queryRunner.manager.save(Notification, {
          id: uuid(),
          createdBy: user.id,
          user: {
            id: admin.id,
          },
          title: `Escalated Issue from ${user?.name}`,
          type: NotificationType.TICKET_ASSIGNMENT,
          url: `tickets/${ticket.id}`,
          content: ticket.type,
        } as any);
      }
      await queryRunner.manager.save(Notification, {
        id: uuid(),
        createdBy: user.id,
        user: ticket?.user,
        title: 'ticket update',
        url: `tickets/${ticket.id}`,
        type: NotificationType.TICKET_ASSIGNMENT,
        content: `your ticket is updated `,
      } as any);
      await queryRunner.commitTransaction();
      return updated;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      handleError(error);
    } finally {
      await queryRunner.release();
    }
  }

  async addMessage(ticketId: string, ticketMessageDto: TicketMessageDto, user: UserDto) {
    const ticket = await this.findOne(ticketId, { relations: ['user', 'course'] });
    if (ticket) {
      if (ticket.status === TicketStatus.RESOLVED) {
        throw new ConflictException('can not reply on a resolved ticket');
      }
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      try {
        const uid = uuid();
        await queryRunner.manager.save(Message, { ...ticketMessageDto, id: uid, ticket, user: { id: user.id } });
        const notification = {
          id: uuid(),
          createdBy: user.id,
          user: ticket.user,
          title: `New from ${user.firstName}`,
          url: `tickets/${ticket?.id}`,
          content: `Ticket has New reply`,
          type: NotificationType.TICKET_MESSAGE
        };
        if (user.id === ticket.user.id) {
          delete notification.user;
        }
        await queryRunner.manager.save(Notification, notification);
        await queryRunner.commitTransaction();
        return { ...ticket };
      } catch (error) {
        await queryRunner.rollbackTransaction();
        handleError(error);
      } finally {
        await queryRunner.release();
      }
    }
    throw new NotFoundException('Ticket not found');
  }
}
