import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost;

    const ctx = host.switchToHttp();
    const locals = ctx.getResponse().locals;
    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let code;
    let message;
    console.log(exception);
    
    if (exception instanceof HttpException) {
      code =
        (exception as any).code ??
        (exception as any)?.getResponse()?.error ??
        (exception as any)?.error ??
        'unkown_error';
      message =
        (exception as any).response?.message ?? (exception as Error).message;
    }
    const responseBody = {
      status: httpStatus,
      error: {
        code: code ?? 'unkown_error',
        message: message ?? 'Internal server error',
      },
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(ctx.getRequest()),
      requestId: locals.requestId,
    };
    if (
      process.env.SHOW_RESPONSE_DETAILS &&
      ((exception as any).error || (exception as any).details)
    ) {
      (responseBody.error as any).details =
        (exception as any).details ?? (exception as any).error?.message;
    }

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
