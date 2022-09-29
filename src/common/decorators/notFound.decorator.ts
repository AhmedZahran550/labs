import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { NotFoundInterceptor } from '../interceptors/notFound.interceptor';

export function UseNotFoundInterceptor() {
  return applyDecorators(UseInterceptors(NotFoundInterceptor));
}
