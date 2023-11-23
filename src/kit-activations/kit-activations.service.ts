import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
} from '@nestjs/common';
import {
  ActivationBody,
  CreateActivationDto,
} from './dto/create-Activation.dto';
import { UpdateActivationDto } from './dto/update-Activation.dto';
import { Timestamp } from 'src/firebase';
import { KitsService } from './../kits/kits.service';
import { FirestoreService } from '../common/firestore.service';
import { APIOptions } from '../common/api.options';
import { User } from '../auth/entities/user.entity';
const KIT_ACTIVATION = 'kit-activations';
@Injectable()
export class KitActivationsService extends FirestoreService<
  CreateActivationDto,
  UpdateActivationDto
> {
  constructor(private kitsService: KitsService) {
    super(KIT_ACTIVATION);
  }

  async activate(createDto: Omit<ActivationBody, 'id'>, user: User) {
    const [kit] = await this.kitsService.findAll({
      filters: [
        // { field: 'customer.id', value: user?.customer?.id },
        { field: 'code', value: createDto.code },
      ],
    });
    if (!kit)
      throw new BadRequestException(
        'Not Valid Activation Code',
        'NOT_VALID_CODE',
      );
    const options: APIOptions = {
      filters: [
        { field: 'user.id', value: user.id },
        { field: 'kit.code', value: createDto.code },
      ],
    };
    const [activation] = await this.findAll(options);
    if (activation) throw new ConflictException('already Activated');
    const doc = await this.collection.add({
      user: { id: user.id },
      customer: { id: user?.customer?.id },
      kit: { code: createDto.code, id: kit.id },
      timestamp: Timestamp.now(),
    });
    return {message: 'Activation success' };
  }
}
