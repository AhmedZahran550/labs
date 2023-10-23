export class CreateSessionDto {
  ip: string;
  agent: string;
  expiry: any;

  customer: { id: string };
}
