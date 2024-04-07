import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { CustomersService } from 'src/customers/customers.service';
import { SessionsService } from 'src/sessions/sessions.service';
import { UsersService } from 'src/users/users.service';
import { auth } from '../firebase';
import { Role } from './auth.model';
import { User } from './entities/user.entity';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { TempTokenDto } from './dto/temp.token.dto';
@Injectable()
export class AuthService {
  constructor(
    private customersService: CustomersService,
    private sessionsService: SessionsService,
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async renewSession(user: User) {
    const sixtyMinutesAfter = new Date().getTime() + 60 * 60000;
    const expiry = this.sessionsService.fromMillisToTimestamp(sixtyMinutesAfter);
    await this.sessionsService.update(user.id, {
      expiry,
    });
  }

  async deleteSession(user: User) {
    await this.sessionsService.remove(user.id);
  }

  async logout(user: User) {
    try {
      return await this.sessionsService.remove(user.sessionId);
    } catch (error) {}
  }

  async impersonate(id: string, user: User) {
    try {
      if (user.roles.includes(Role.ADMIN)) {
        const token = await auth.createCustomToken(id);
        return { token };
      }
      if (user.roles.includes(Role.LMS_ADMIN)) {
        // Fetch the user associated with the provided id from the "users" collection
        const targetUser = await this.usersService.findOne(id);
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
      email: email
    }
    const updateOptions: JwtSignOptions = {
      expiresIn: '30d',
      ...options,
      subject: userRecord.uid,
      
    }
    return await this.jwtService.signAsync(updatedPayload, updateOptions);
  }

  private async verifyTempToken(token: string) {
    return await this.jwtService.verifyAsync(token)
  }

  async generateCustomToken(tempToken: string) {
    try {
      await this.verifyTempToken(tempToken);
    const decodedToken = this.jwtService.decode(tempToken);
    console.log('decodedToken', decodedToken)
    return await auth.createCustomToken(decodedToken.sub)
    } catch (error) {
      console.error(error)
    }
  }
}
