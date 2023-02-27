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
  Put,
  Query,
} from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { Role } from '../auth/auth.model';
import { Roles } from '../auth/decorator';
import { PageDto } from '../common/paging/page.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() userDto: CreateUserDto) {
    return this.usersService.set(userDto);
  }

  @Put(':id')
  set(@Param('id') id: string, @Body() userDto: CreateUserDto) {
    userDto.id = id;
    return this.usersService.set(userDto);
  }

  @Patch(':id')
  patch(@Param('id') userId: string, @Body() userDto: UpdateUserDto) {
    userDto.id = userId;
    console.log('userDto', userDto);
    return this.usersService.update(userId, userDto);
  }

  @Get()
  @Roles(Role.MANAGER, Role.ADMIN)
  findAll(@Query() paging: PageDto) {
    return this.usersService.findAll(paging);
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  // @Patch(':id')
  // @HttpCode(HttpStatus.NO_CONTENT)
  // @IsNotEmptyPayload()
  // @Roles(Role.ADMIN)
  // update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
  //   return this.usersService.update(id, updateUserDto);
  // }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
