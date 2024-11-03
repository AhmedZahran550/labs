import { Body, Controller, Headers, Post } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { UserDto } from '../common/models/user.model';
import { AnalyticsService } from './analytics.service';
import { CreateAnalyticsDto, CreateAnalyticsDtoList } from './dto/create-analytics.dto';

@Controller('analytics')
@Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post()
  create(
    @Body() createAnalyticsDto: CreateAnalyticsDto,
    @AuthUser() user: UserDto,
    @Headers('sessionId') sessionId: string,
  ) {
    createAnalyticsDto.userId = (user as any).uid;
    createAnalyticsDto.sessionId = sessionId;
    return this.analyticsService.create(createAnalyticsDto);
  }

  // @Post('/batch')
  // createBatch(
  //   @Body() createAnalyticsDtoList: CreateAnalyticsDtoList,
  //   @AuthUser() user: UserDto,
  //   @Headers('sessionId') sessionId: string,
  // ) {
  //   try {
  //     const dtoList = createAnalyticsDtoList.items.map((dto) =>
  //       this.addMetadata(dto, user, sessionId),
  //     );
  //     return this.analyticsService.batchCreate(
  //       JSON.parse(JSON.stringify(dtoList)),
  //     );
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }

  @Post('/batch')
  async createBatch(
    @Body() createAnalyticsDtoList: CreateAnalyticsDtoList,
    @AuthUser() user: UserDto,
    @Headers('sessionId') sessionId: string,
  ) {
    try {
      // Map metadata to each DTO
      const dtoList = createAnalyticsDtoList.items.map((dto) => this.addMetadata(dto, user, sessionId));

      // Call the filteredBatchCreate method to insert only valid records
      const result = await this.analyticsService.filteredBatchCreate(dtoList);
      return result;
    } catch (error) {
      console.error('Batch creation failed', error);
      throw new Error('Batch analytics creation failed.');
    }
  }

  private addMetadata(createAnalyticsDto: CreateAnalyticsDto, user: UserDto, sessionId: string) {
    createAnalyticsDto.userId = (user as any).uid;
    createAnalyticsDto.sessionId = sessionId;
    return createAnalyticsDto;
  }
}
