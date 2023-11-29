import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ForbiddenException,
} from '@nestjs/common';
import { QuestionsBankService } from './questions-bank.service';
import { PostQuizQuestion } from '../../experiments/entities/experiment.entity';
import { User } from '../../auth/entities/user.entity';
import { AuthUser, Roles } from '../../auth/decorator';
import { Role } from '../../auth/auth.model';
import { AnyValidBody } from '../../common/decorators/anyValidBody.decorator';

@Controller('customers/:customerId/questionBank')
@Roles(Role.ADMIN)
export class QuestionsBankController {
  constructor(private readonly questionsBankService: QuestionsBankService) {}

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Post()
  create(
    @Param('customerId') customerId: string,
    @AnyValidBody() PostQuizQuestion: PostQuizQuestion,
    @AuthUser() user: User,
  ) {
    this.checkAccess(customerId, user);
    return this.questionsBankService.create(customerId, {
      ...PostQuizQuestion,
      user: { id: user.id },
    });
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Get()
  findAll(@AuthUser() user: User, @Param('customerId') customerId: string) {
    this.checkAccess(customerId, user);
    return this.questionsBankService.findAll(customerId);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Get(':id')
  findOne(
    @AuthUser() user: User,
    @Param('id') id: string,
    @Param('customerId') customerId: string,
  ) {
    this.checkAccess(customerId, user);
    return this.questionsBankService.findOne(customerId, id);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Patch(':id')
  update(
    @AuthUser() user: User,
    @Param('id') id: string,
    @Param('customerId') customerId: string,
    @AnyValidBody() updateQuestionsBankDto: PostQuizQuestion,
  ) {
    this.checkAccess(customerId, user);
    return this.questionsBankService.update(customerId, id, {
      ...updateQuestionsBankDto,
    });
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Delete(':id')
  remove(
    @AuthUser() user: User,
    @Param('id') id: string,
    @Param('customerId') customerId: string,
  ) {
    this.checkAccess(customerId, user);
    return this.questionsBankService.remove(customerId, id);
  }

  checkAccess(customerId: string, user: User) {
    if (!user.roles.includes(Role.ADMIN) && customerId !== user?.customer?.id) {
      throw new ForbiddenException('Access denied');
    }
  }
}
