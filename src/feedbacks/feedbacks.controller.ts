import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Headers,
} from '@nestjs/common';
import { FeedbacksService } from './feedbacks.service';
import { CreateFeedbackDto, FeedbacksQuery } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { User } from 'src/auth/entities/user.entity';
import { APIOptions } from '../common/api.options';

@Controller('feedbacks')
@Roles(Role.ADMIN)
export class FeedbacksController {
  constructor(private readonly feedbacksService: FeedbacksService) {}

  @Post()
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  create(
    @Body() createFeedbackDto: CreateFeedbackDto,
    @AuthUser() user: User,
    @Headers('sessionId') sessionId: string,
  ) {
    const dto = {
      ...createFeedbackDto,
      user: {
        id: user.id,
        customer: {
          id: user?.customer?.id,
        },
      },
      sessionId,
    };
    return this.feedbacksService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  findAll(@Query() query: FeedbacksQuery, @AuthUser() user: User) {
    const options = this.checkLMSAdmin(user);
    return this.feedbacksService.findAllPaginated(query, options);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.feedbacksService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateFeedbackDto: UpdateFeedbackDto,
  ) {
    return this.feedbacksService.update(id, { ...updateFeedbackDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.feedbacksService.remove(id);
  }

  checkLMSAdmin(user: User) {
    if (user.roles.includes(Role.LMS_ADMIN)) {
      return {
        filters: [{ field: 'user.customer.id', value: user.customer.id }],
      } as APIOptions;
    }
    return {
      filters: [],
    };
  }
}
