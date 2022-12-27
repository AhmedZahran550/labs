import { Role } from 'src/auth/auth.model';

export enum Gender {
  male = 'male',
  female = 'female',
}

export class UserCustomer {
  id: string;
  name?: string;
}
export interface User {
  id: string;
  uid?: string;
  password: string;
  email: string;
  title: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  forceChangePassword: boolean;
  roles: Role[];
  customer: UserCustomer;
  disabled: boolean;
  expireAt: number;
  get displayName();
}
