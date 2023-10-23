import { Injectable } from '@nestjs/common';
import { CustomersService } from 'src/customers/customers.service';
import { SessionsService } from 'src/sessions/sessions.service';
import { UsersService } from 'src/users/users.service';
import { auth } from '../firebase';
import { User } from './entities/user.entity';
@Injectable()
export class AuthService {
  constructor(
    private customersService: CustomersService,
    private sessionsService: SessionsService,
    private usersService: UsersService,
  ) {}

  async renewSession(user: User) {
    const sixtyMinutesAfter = new Date().getTime() + 60 * 60000;
    const expiry =
      this.sessionsService.fromMillisToTimestamp(sixtyMinutesAfter);
    await this.sessionsService.update(user.id, {
      expiry,
    });
  }

  async deleteSession(user: User) {
    await this.sessionsService.remove(user.id);
  }

  async impersonate(id: string) {
    try {
      const token = await auth.createCustomToken(id);
      return { token };
    } catch (error) {
      throw error;
    }
  }
}
