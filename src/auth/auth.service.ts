import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { CustomersService } from 'src/customers/customers.service';
import { SessionsService } from 'src/sessions/sessions.service';
import { UsersService } from 'src/users/users.service';
import { auth } from '../firebase';
import { Role } from './auth.model';
import { UserDto } from '../common/models/user.model';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { TempTokenDto } from './dto/temp.token.dto';
@Injectable()
export class AuthService {
  constructor(
    private customersService: CustomersService,
    private sessionsService: SessionsService,
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async renewSession(user: UserDto) {
    const sixtyMinutesAfter = new Date().getTime() + 60 * 60000;
    const expiry = this.sessionsService.fromMillisToTimestamp(sixtyMinutesAfter);
    await this.sessionsService.update(user.id, {
      expiry,
    });
  }

  async deleteSession(user: UserDto) {
    await this.sessionsService.remove(user.id);
  }

  async logout(user: UserDto) {
    try {
      return await this.sessionsService.remove(user.sessionId);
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
}
