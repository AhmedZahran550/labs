import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const resp = context.switchToHttp().getResponse();
    const now = Date.now();
    return next
      .handle()
      .pipe(
        tap(() => this.logger.log(`${Date.now() - now}ms ${resp.statusCode}`)),
      );
  }
}
