import { CallHandler, ExecutionContext, Injectable, NestInterceptor, UnauthorizedException } from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
// only works with fetching data
// TODO check rollback transaction for edit and delete cases
@Injectable()
export class PostAuthorizeInterceptor implements NestInterceptor {
  constructor(private readonly responseKey: string, private readonly requestKey: string) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next
      .handle()
      .pipe(
        map(data => {
          const request = context.switchToHttp().getRequest();
          if (data[this.responseKey] !== request.params[this.requestKey]) {
            throw new UnauthorizedException("You are not authorized to access this resource");
          }
          return data;
        }),
      );
  }
}