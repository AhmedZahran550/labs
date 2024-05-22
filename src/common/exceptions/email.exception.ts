export class EmailException extends Error {
  constructor(message: string) {
    super(message);
  }
}