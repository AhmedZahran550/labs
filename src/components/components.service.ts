import { Inject, Injectable } from '@nestjs/common';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DBService } from 'src/database/db.service';
import { Component } from 'src/database/entities/component.entity';

const COMPONENTS = 'components';

@Injectable()
export class ComponentsService extends DBService<Component, CreateComponentDto, UpdateComponentDto> {
  constructor(
    @InjectRepository(Component)
    private componentRepository: Repository<Component>,
  ) {
    super(componentRepository);
  }

  async getSummariesByKeys(keys: string[]): Promise<Record<string, any>> {
    if (!keys?.length) {
      return {};
    }

    const components = await this.componentRepository.find({
      where: { name: In(keys) },
      select: ['name', 'summary', 'title'],
    });

    return Object.fromEntries(
      components.map((component) => [
        component.name,
        {
          title: component.title ?? {
            ar: '',
            en: '',
          },
          text: component.summary?.text ?? {
            ar: '',
            en: '',
          },
        },
      ]),
    );
  }
}
