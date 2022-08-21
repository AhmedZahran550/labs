import { Injectable } from '@nestjs/common';
import { env } from 'process';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  create(createClientDto: CreateClientDto) {
    return 'This action adds a new client';
  }

  findAll() {
    return `This action returns all clients`;
  }

  findOne(id: string) {
    console.log(
      'process.env.CLIENT_VERSION_HARD',
      process.env.CLIENT_VERSION_HARD,
    );
    return {
      version: {
        hard: process.env.CLIENT_VERSION_HARD ?? '0.0.200',
      },
    };
  }

  update(id: number, updateClientDto: UpdateClientDto) {
    return `This action updates a #${id} client`;
  }

  remove(id: number) {
    return `This action removes a #${id} client`;
  }
}
