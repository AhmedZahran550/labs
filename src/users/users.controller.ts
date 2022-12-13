import { AnyValidBody } from '@decorators/anyValidBody.decorator';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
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
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { IsNotEmptyPayload } from '../common/decorators/notEmpty.decorator';
import { PageDto } from '../common/paging/page.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() userDto: CreateUserDto) {
    console.log(userDto);
    return this.usersService.create(userDto);
  }
  @Get()
  @Roles(Role.MANAGER, Role.ADMIN)
  findAll(@Query() paging: PageDto) {
    return this.usersService.findAll(paging);
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string, @AuthUser() user: User) {
    return this.usersService.findOne(id);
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
}
