import { applyDecorators, UsePipes } from '@nestjs/common';
import { ValidatePayloadExistsPipe } from '../pipes/validatePayloadExists.pipe';

export function IsNotEmptyPayload() {
  return applyDecorators(UsePipes(ValidatePayloadExistsPipe));
}
