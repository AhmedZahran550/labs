// https://wanago.io/2021/07/12/api-nestjs-confirming-email/

import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

type IEmailOptions = ISendMailOptions;
@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}
  async sendEmail(emailOptions: IEmailOptions) {
    return this.mailerService.sendMail({
      ...emailOptions,
    });
  }
}
