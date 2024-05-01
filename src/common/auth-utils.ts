import { UnauthorizedException } from '@nestjs/common';
import { User } from 'src/auth/entities/user.entity';

type AccessOptions = {
  userId?: string;
  customerId?: string;
};
function checkAccess(user: User, data: AccessOptions) {
  if (data.userId && user.id !== data.userId) {
    throw new UnauthorizedException('Access denied');
  }
  if (data.customerId && user.customer.id !== data.customerId) {
    throw new UnauthorizedException('Access denied');
  }
}

export { checkAccess };
