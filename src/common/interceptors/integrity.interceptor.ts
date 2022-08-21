import {
  CallHandler,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { Observable } from 'rxjs';
@Injectable()
export class IntegrityInterceptor implements NestInterceptor {
  private logger = new Logger(IntegrityInterceptor.name);
  intercept(context: ExecutionContext, stream$: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const hmac = request.headers['hmac'];
    if (!hmac) {
      throw new ForbiddenException('Forbidden access');
    }

    const reqHmac = crypto
      .createHmac('sha256', process.env.HMAC_PRIATE_KEY)
      .update(JSON.stringify(request.body))
      .digest('hex');
    if (hmac !== reqHmac) {
      throw new ForbiddenException('Forbidden access');
    }

    return stream$.handle();
  }
}
