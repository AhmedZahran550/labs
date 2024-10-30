import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CustomersService } from 'src/customers/customers.service';
import { SessionsService } from 'src/sessions/sessions.service';
import { UsersService } from 'src/users/users.service';
import { auth } from '../firebase';
import { Role } from './auth.model';
import { UserDto } from '../common/models/user.model';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { TempTokenDto } from './dto/temp.token.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Customer } from 'src/database/entities/customer.entity';
import { Session } from 'src/database/entities/sessions.entity';
import { MoreThan, Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { RequestMetadata } from './decorator/request-metadata.decorator';
import { AnalyticsService } from 'src/analytics/analytics.service';
import { CreateAnalyticsDto } from 'src/analytics/dto/create-analytics.dto';
@Injectable()
export class AuthService {
  constructor(
    private customersService: CustomersService,
    private sessionsService: SessionsService,
    private usersService: UsersService,
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Session) private sessionRepository: Repository<Session>,
    private readonly analyticsService: AnalyticsService, // Inject AnalyticsService
    private jwtService: JwtService,
  ) {}

  async renewSession(user: UserDto) {
    const expiry = new Date().getTime() + 60 * 60000;
    await this.sessionsService.update(user.sessionId, {
      expiry,
    });
  }

  async deleteSession(user: UserDto) {
    await this.sessionsService.delete(user.sessionId);
  }

  async logout(user: UserDto) {
    try {
      return await this.sessionsService.delete(user.sessionId);
    } catch (error) {}
  }

  async impersonate(id: string, user: UserDto) {
    try {
      if (user.roles.includes(Role.ADMIN)) {
        const token = await auth.createCustomToken(id);
        return { token };
      }
      if (user.roles.includes(Role.LMS_ADMIN)) {
        // Fetch the user associated with the provided id from the "users" collection
        const targetUser = await this.usersService.findOne(id, {
          relations: ['customer'],
        });
        console.log(targetUser);
        if (targetUser && targetUser.customer?.id && user.customer.id === targetUser.customer.id) {
          // Check if the LMS_ADMIN has the same customer ID as the user to impersonate
          const token = await auth.createCustomToken(id);
          return { token };
        } else {
          // Deny impersonation if customer IDs don't match
          throw new ForbiddenException('Cannot impersonate user from a different customer');
        }
      }
    } catch (error) {
      throw error;
    }
  }

  async generateTempToken(email: string, payload: {}, options: {}) {
    const userRecord = await auth.getUserByEmail(email);
    const updatedPayload = {
      payload,
    };
    const updateOptions: JwtSignOptions = {
      expiresIn: '30d',
      ...options,
      subject: userRecord.uid,
    };
    return await this.jwtService.signAsync(updatedPayload, updateOptions);
  }

  private async verifyTempToken(token: string) {
    return await this.jwtService.verifyAsync(token);
  }

  async generateCustomToken(tempToken: string) {
    try {
      await this.verifyTempToken(tempToken);
      const decodedToken = this.jwtService.decode(tempToken);

      if (!decodedToken || !decodedToken.sub) {
        throw new BadRequestException('Invalid token');
      }

      const customer = await this.customersService.findOne(decodedToken.payload.customerId);
      // check if customer is disabled
      if (!customer || customer.disabled) {
        throw new UnauthorizedException('Customer is disabled', 'UNAUTHORIZED');
      }

      if (customer.expireAt && customer.expireAt < new Date()) {
        throw new UnauthorizedException('Customer has expired', 'UNAUTHORIZED');
      }

      return await auth.createCustomToken(decodedToken.sub);
    } catch (error) {
      throw error;
    }
  }

  async postlogin(user: UserDto, metadata: RequestMetadata) {
    const { ipAddress, userAgent } = metadata;
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    // Fetch the user and associated customer
    const userEntity = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['customer'],
    });

    const customer = userEntity.customer;

    // Fetch all sessions under this customer within the past hour
    const activeSessions = await this.sessionRepository
      .createQueryBuilder('session')
      .innerJoin('session.user', 'user')
      .innerJoin('user.customer', 'customer')
      .where('customer.id = :customerId', { customerId: customer.id })
      .andWhere('session.lastActiveDate > :oneHourAgo', { oneHourAgo })
      .select(['session.id']) // Select only necessary fields for performance
      .getCount(); // Get only the count of active sessions

    // if (!customer.allowConcurrentLogin) {
    //   const existingSession = activeSessions.find((s) => s.user.id === user.id);
    //   if (existingSession && existingSession.signInIp !== ipAddress) {
    //     throw new ForbiddenException('Simultaneous logins are not allowed');
    //   }
    // }

    // Check for max concurrent users
    if (customer.maxConcurrentUsers > 0 && activeSessions >= customer.maxConcurrentUsers) {
      throw new ForbiddenException('Max concurrent users reached. Contact administrator.');
    }

    // Create new session
    const sessionId = uuid();
    const newSession = this.sessionRepository.create({
      id: sessionId,
      signInIp: ipAddress,
      userAgent,
      user: userEntity,
      createdBy: user.id,
    });

    // Execute both operations concurrently
    await Promise.all([this.sessionRepository.save(newSession), this.createLoginAnalytics(user, sessionId)]);

    // Return session claims
    return {
      sessionClaims: {
        sessionId,
        signInIp: ipAddress,
        userAgent,
      },
    };
  }

  // Helper method to create a login analytics record
  private async createLoginAnalytics(user: UserDto, sessionId: string) {
    const analyticsDto = new CreateAnalyticsDto();
    analyticsDto.type = 'action'; // Type set to 'action' for a login event
    analyticsDto.name = 'login'; // Name of the event is 'login'
    analyticsDto.userId = user.id; // User ID
    analyticsDto.sessionId = sessionId; // Session ID
    analyticsDto.app = {
      platformInfo: {
        name: 'LMS_PORTAL',
      },
    };

    // Call the analytics service to create the record
    await this.analyticsService.create(analyticsDto);
  }
}
