import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface RequestMetadata {
  ipAddress: string;
  userAgent: string;
}

export const RequestMetadata = createParamDecorator((data: unknown, ctx: ExecutionContext): RequestMetadata => {
  const request = ctx.switchToHttp().getRequest();

  // Extract IP address directly from the request headers or socket
  const ipAddress = request.headers['x-forwarded-for'] || request.socket.remoteAddress;
  const userAgent = request.headers['user-agent'] || 'Unknown User-Agent';

  return {
    ipAddress,
    userAgent,
  };
});
