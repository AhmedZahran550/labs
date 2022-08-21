import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { IntegrityInterceptor } from '../interceptors/integrity.interceptor';

export function UseHMAC() {
  return applyDecorators(UseInterceptors(IntegrityInterceptor));
}
