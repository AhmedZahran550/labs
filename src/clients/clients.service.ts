import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

const CLIENTS = 'clients';
@Injectable()
export class ClientsService extends FirestoreService<
  CreateClientDto,
  UpdateClientDto
> {
  constructor() {
    super(CLIENTS);
  }
}
