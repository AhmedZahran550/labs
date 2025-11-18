export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  MANAGER = 'manager',
  LEARNER = 'learner',
  INSTRUCTOR = 'instructor',
  LMS_ADMIN = 'lms_admin',
  RESELLER = 'reseller',
  SYSTEM_USER = 'system_user',
}

export const Roles = Object.values(Role);
