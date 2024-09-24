import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Headers } from '@nestjs/common';
import { FeedbacksService } from './feedbacks.service';
import { CreateFeedbackDto, FeedbacksQuery } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { UserDto } from 'src/common/models/user.model';
import { APIOptions } from '../common/api.options';
import { Paginate, PaginateQuery } from 'nestjs-paginate';

@Controller('feedbacks')
@Roles(Role.ADMIN)
export class FeedbacksController {
  constructor(private readonly feedbacksService: FeedbacksService) {}

  @Post()
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  create(
    @Body() createFeedbackDto: CreateFeedbackDto,
    @AuthUser() user: UserDto,
    @Headers('sessionId') sessionId: string,
  ) {
    const dto = {
      ...createFeedbackDto,
      user: {
        id: user.id,
      },
      experiment: {
        id: createFeedbackDto.experimentId,
      },
      sessionId,
      createdBy: user.id,
    };
    return this.feedbacksService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  findAll(@Paginate() query: PaginateQuery, @AuthUser() user: UserDto) {
    if (user.roles.includes(Role.LMS_ADMIN)) {
      return this.feedbacksService.findAll({
        ...query,
        where: { user: { customer: { id: user.customer.id } } },
        enableCache: true,
      });
    }
    return this.feedbacksService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.feedbacksService.findOne(id,{enableCache:true});
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFeedbackDto: UpdateFeedbackDto) {
    return this.feedbacksService.update(id, { ...updateFeedbackDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.feedbacksService.delete(id);
  }
}
