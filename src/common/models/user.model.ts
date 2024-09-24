import { Role } from 'src/auth/auth.model';
import { Policy } from '../../auth/policies.types';
import { IsOptional, IsString } from 'class-validator';

export enum Gender {
  male = 'male',
  female = 'female',
}

export class UserCustomer {
  @IsString()
  id: string;
  @IsString()
  @IsOptional()
  name?: string;
}
export class UserDto {
  id: string;
  uid?: string;
  name?:string;
  password: string;
  email: string;
  title: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  setNewPassword?: boolean;
  forceChangePassword: boolean;
  sessionId: string;
  roles: Role[];
  customer: UserCustomer;
  disabled: boolean;
  expireAt: number;
  timestamp: any;
  maxActiveLicenses?: number;
  country: {
    code: string;
  }
  get displayName() {
    return this.firstName + ' ' + this.lastName;
  }
  policies: Policy[];
  showPrivacyApproval: boolean;

  constructor(user: Partial<UserDto>) {
    Object.assign(this, user);
  }
}
