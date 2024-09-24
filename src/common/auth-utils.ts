import { UnauthorizedException } from '@nestjs/common';
import { UserDto } from 'src/common/models/user.model';

type AccessOptions = {
  userId?: string;
  customerId?: string;
};
function checkAccess(user: UserDto, data: AccessOptions) {
  if (data.userId && user.id !== data.userId) {
    throw new UnauthorizedException('Access denied');
  }
  if (data.customerId && user.customer.id !== data.customerId) {
    throw new UnauthorizedException('Access denied');
  }
}

export { checkAccess };
