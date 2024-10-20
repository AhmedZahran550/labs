import { LoggerService } from '@common/logger.service';
import { UserDto } from '@common/models/user.model';
import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as requestIp from 'request-ip';
import { Log } from 'src/database/entities/log.entity';
import { v4 as uuid } from 'uuid';
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  constructor(private logService: LoggerService) {}
  private logger = new Logger('HTTP');
  use(req: Request, res: Response, next: NextFunction) {
    if (req.path.startsWith('/api/logs')) {
      next(); // Skip logging and proceed to the next middleware or route handler
    }
    const { method, originalUrl } = req;
    const userAgent = req.get('user-agent') || '';
    const uid = uuid();
    const startTime = Date.now();
    res.locals.requestId = uid;
    res.setHeader('requestId', uid);
    res.on('finish',() => {
      const { user } = req as any;
      const { statusCode } = res;
      const finishTime = Date.now();
      const elapsedTime = finishTime - startTime;
      const clientIp = requestIp.getClientIp(req);
      const userId = user ? (user as UserDto)?.id : null;
      const resource = req.path.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, ':id');
      const log: Log = {
        id: uid,
        clientIp,
        createdBy: userId ??"QJeh3dXeAXMjyyh2doMiEO5c37p2",
        user: { id: userId },
        sessionId: user?.sessionId,
        // user,
        resource,
        url: originalUrl,
        method,
        userAgent,
        requestTimeInMillis: elapsedTime,
        reqBody: JSON.stringify(req.body),
        statusCode: statusCode.toString(),
      } as any as Log;
      if (res.locals.error) {
        log.error = res.locals.error;
      }
      this.logService.logAsync(log);
    });
    next();
  }
}
