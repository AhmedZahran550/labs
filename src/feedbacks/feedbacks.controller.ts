import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
} from '@nestjs/common';
import { FeedbacksService } from './feedbacks.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { User } from 'src/auth/entities/user.entity';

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
      },
      sessionId,
    };
    return this.feedbacksService.create(dto);
  }

  @Get()
  findAll() {
    return this.feedbacksService.findAll();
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
}
