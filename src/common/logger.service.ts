import { Injectable, Logger, ConsoleLogger } from '@nestjs/common';

@Injectable()
export class MyLoggerService extends ConsoleLogger {
  // Optionally, you can customize the constructor and extend functionality
  // constructor(context?: string, isTimestampEnabled?: boolean) {
  //   super(context, isTimestampEnabled);
  // }
  // You can also add custom methods or override existing ones
  // log(message: string) {
  //   super.log(`Custom Log: ${message}`);
  // }
}
