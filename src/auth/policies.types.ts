import { InferSubjects, PureAbility } from '@casl/ability';
import { UserDto } from '../common/models/user.model';

export enum Subject {
  experiments = 'experiments',
  customers = 'customers',
  users = 'users',
  reports = 'reports',
  customerReports = 'customerReports',
}

export type Subjects = InferSubjects<typeof UserDto | Subject> | 'all';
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
export const HTTP_METHOD_TO_POLICY_ACTION: Record<string, PolicyAction> = {
  GET: PolicyAction.Get, // Default for GET /:id
  POST: PolicyAction.Create,
  PATCH: PolicyAction.Update,
  PUT: PolicyAction.Update,
  DELETE: PolicyAction.Delete,
};
export interface IPolicyHandler {
  handle(ability: AppAbility): boolean;
}

type PolicyHandlerCallback = (ability: AppAbility) => boolean;

export type PolicyHandler = IPolicyHandler | PolicyHandlerCallback;
