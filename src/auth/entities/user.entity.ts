import { Role } from 'src/auth/auth.model';
import { Policy } from '../policies.types';

export enum Gender {
  male = 'male',
  female = 'female',
}

export class UserCustomer {
  id: string;
  name?: string;
}
export class User {
  id: string;
  uid?: string;
  password: string;
  email: string;
  title: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  setNewPassword?: boolean;
  forceChangePassword: boolean;
  roles: Role[];
  customer: UserCustomer;
  disabled: boolean;
  expireAt: number;
  timestamp: any;
  get displayName() {
    return this.firstName + ' ' + this.lastName;
  }
  policies: Policy[];
  showPrivacyApproval: boolean;

  constructor(user: Partial<User>) {
    Object.assign(this, user);
  }
}
