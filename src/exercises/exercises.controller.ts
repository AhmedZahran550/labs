import { AnyValidBody } from '@decorators/anyValidBody.decorator';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import {
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { User } from '../users/entities/user.entity';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ExercisesService } from './exercises.service';

@Controller('exercises')
@Roles(Role.ADMIN)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  findAll() {
    return this.exercisesService.findAll();
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string) {
    return this.exercisesService.findOne(id);
  }

  // @Post()
  // @Roles(Role.USER)
  // create(
  //   @AnyValidBody() createExerciseDto: CreateExerciseDto,
  //   @AuthUser() user: User,
  //   @Headers('sessionId') sessionId: string,
  // ) {
  //   return this.exercisesService.create(
  //     this.addUserData(createExerciseDto, user),
  //   );
  // }

  @Post(':id')
  @Roles(Role.USER)
  createWithId(
    @Param('id') id: string,
    @AnyValidBody() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: User,
  ) {
    console.log('createWithId', JSON.stringify(user));
    return this.exercisesService.set(
      id,
      this.addUserData(createExerciseDto, user),
    );
  }

  @Patch(':id')
  @Roles(Role.USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('id') id: string,
    @AnyValidBody() updateExerciseDto: UpdateExerciseDto,
    @AuthUser() user: User,
  ) {
    const edto = this.addUserData(updateExerciseDto, user);
    await this.exercisesService.update(id, edto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exercisesService.remove(id);
  }

  private addUserData(obj: any, user?: User) {
    const name = user.firstName
      ? user.firstName + ' ' + user.lastName
      : user.email;
    return {
      ...obj,
      user: {
        id: user.id,
        displayName: user.displayName ?? name,
        customer: {
          id:
            user.customer?.id ??
            (user as any).profile?.customer?.id ??
            (user as any).customerId,
        },
      },
    } as CreateExerciseDto;
  }

  @Get('/:id/score')
  @UseNotFoundInterceptor()
  @Roles(Role.USER)
  getScore(@Param('id') id: string) {
    return this.exercisesService.getScore(id);
  }
}
