import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { IntegrityInterceptor } from '../interceptors/integrity.interceptor';
import { PostAuthorizeInterceptor } from '../interceptors/post-authorize.interceptor';

export function PostAuthorize(responseKey: string, requestKey: string) {
  return applyDecorators(UseInterceptors(new PostAuthorizeInterceptor(responseKey, requestKey)));
}
