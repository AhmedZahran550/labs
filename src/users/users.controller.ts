import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { IsNotEmptyPayload } from '../common/decorators/notEmpty.decorator';
import { PageDto } from '../common/paging/page.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post(':id')
  create(@Param('id') id: string, @Body() createUserDto: CreateUserDto) {
    console.log('getting user', id);
    return this.usersService.set(id, createUserDto);
  }

  @Get()
  @Roles(Role.MANAGER, Role.ADMIN)
  findAll(@Query() paging: PageDto) {
    return this.usersService.findAll(paging);
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string, @AuthUser() user: User) {
    if (user.id === id || user.roles) return this.usersService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @IsNotEmptyPayload()
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  // @Post(':id/roles')
  // @HttpCode(HttpStatus.OK)
  // setRoles(@Param('id') id: string, @Body() roles: string[]) {
  //   console.log('setting roles');
  //   return this.usersService.setRoles(id, roles);
  // }
}
