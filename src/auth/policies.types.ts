import { InferSubjects, PureAbility } from '@casl/ability';
import { User } from './entities/user.entity';

export enum Subject {
  experiments = 'experiments',
  customers = 'customers',
  users = 'users',
  reports = 'reports',
  customerReports = 'customerReports',
}

export type Subjects = InferSubjects<typeof User | Subject> | 'all';
export type AppAbility = PureAbility<[PolicyAction, Subjects]>;

export interface Policy {
  subject: Subject;
  actions: PolicyAction[];
  type?: 'allow' | 'deny';
}

export enum PolicyAction {
  Manage = 'manage',
  Create = 'create',
  Get = 'get',
  List = 'list',
  Update = 'update',
  Delete = 'delete',
}

export interface IPolicyHandler {
  handle(ability: AppAbility): boolean;
}

type PolicyHandlerCallback = (ability: AppAbility) => boolean;

export type PolicyHandler = IPolicyHandler | PolicyHandlerCallback;
