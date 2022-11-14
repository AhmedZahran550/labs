const authErrors = {
  'auth/email-already-exists': 'Email already exists',
};

export class AppError extends Error {
  constructor(error: Error) {
    super(error.message);
  }
}
