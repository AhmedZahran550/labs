import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { KitActivationsService } from './kit-activations.service';
import { ActivationBody } from './dto/create-Activation.dto';
import { UpdateActivationDto } from './dto/update-Activation.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { UserDto } from '../common/models/user.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';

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
  async findAll(@AuthUser() user: UserDto, @Paginate() query: PaginateQuery) {
    const Activation = await this.kitActivationsService.findAll({
      ...query,
      where: { user: { id: user.id } }
    });
    return Activation;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kitActivationsService.findOne(id,{enableCache:true});
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateActivationDto: UpdateActivationDto) {
    return this.kitActivationsService.update(id, { ...updateActivationDto });
  }
}
