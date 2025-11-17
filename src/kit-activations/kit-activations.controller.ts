import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { KitActivationsService } from './kit-activations.service';
import { ActivationBody } from './dto/create-Activation.dto';
import { UpdateActivationDto } from './dto/update-Activation.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { UserDto } from '../common/models/user.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Cacheable, CacheEvict } from '@decorators/cache.decorator';
import { QueryOptions } from 'src/database/query-options';

@Controller('kit-activations')
@Roles(Role.ADMIN)
export class KitActivationsController {
  constructor(private readonly kitActivationsService: KitActivationsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.LEARNER, Role.INSTRUCTOR)
  create(@Body() activationBody: ActivationBody, @AuthUser() user: UserDto) {
    return this.kitActivationsService.activate(activationBody, user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.LEARNER, Role.INSTRUCTOR)
  async findAll(@AuthUser() user: UserDto, @Paginate() query: QueryOptions) {
    const Activation = await this.kitActivationsService.findAll({
      ...query,
      where: { user: { id: user.id } },
    });
    return Activation;
  }

  @Get(':id')
  @Cacheable({ key: 'kit-activations:{{id}}', ttl: 3600 })
  findOne(@Param('id') id: string) {
    return this.kitActivationsService.findOne(id);
  }

  @Patch(':id')
  @CacheEvict('kit-activations:{{id}}')
  update(@Param('id') id: string, @Body() updateActivationDto: UpdateActivationDto) {
    return this.kitActivationsService.update(id, { ...updateActivationDto });
  }
}
