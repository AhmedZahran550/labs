import { Inject, Injectable } from '@nestjs/common';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';
import { FirestoreService } from '@common/firestore.service';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { DBService } from 'src/database/db.service';
import { Component } from 'src/database/entities/component.entity';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';

const COMPONENTS = 'components';

@Injectable()
export class ComponentsService extends DBService<Component, CreateComponentDto, UpdateComponentDto> {
  constructor(
    @InjectRepository(Component)
    private componentRepository: Repository<Component>,
    @Inject(CACHE_MANAGER) cacheManger: CacheStore,
  ) {
    super(componentRepository, {} as any, cacheManger);
  }

  async getSummariesByKeys(keys: string[]): Promise<Record<string, any>> {
    if (!keys || keys.length === 0) {
      return {};
    }

    const components = await this.componentRepository.find({
      where: { name: In(keys) },
      select: ['name', 'summary'], // Only fetch the required fields
    });

    // Transform the result into a map for quick lookup
    return components.reduce(
      (map, component) => {
        map[component.name] = component.summary || {
          text: {
            ar: 'الوصف غير متوفر', // Default Arabic text
            en: 'Description not available', // Default English text
          },
        };
        return map;
      },
      {} as Record<string, any>,
    );
  }
}
