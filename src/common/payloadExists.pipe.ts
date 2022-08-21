import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class PayloadExistsPipe implements PipeTransform {
  transform(value: any) {
    if (!Object.keys(value).length) {
      throw new BadRequestException('Payload should not be empty');
    }

    return value;
  }
}
