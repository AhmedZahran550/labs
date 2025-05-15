import { Controller, Param, Post, Body, HttpStatus, Get, HttpException } from '@nestjs/common';
import { MissionActionsService } from './exerciseMissions.service';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { UserDto } from '@common/models/user.model';
import { CreateMissionActionDto } from './dto/create-mission-action.dto'; // Import DTO
import { QueryFailedError } from 'typeorm';

@Controller('courses/:courseId/exercises/:exerciseId/mission-actions')
@Roles(Role.ADMIN, Role.LEARNER, Role.INSTRUCTOR)
export class MissionActionsController {
  constructor(private readonly missionActionsService: MissionActionsService) {}

  @Post()
  async createMissionAction(
    @Param('exerciseId') exerciseId: string,
    @Body() createMissionActionDto: CreateMissionActionDto, // Pass the DTO directly
    @AuthUser() user: UserDto,
  ) {
    try {
      // Pass the entire DTO and other required params to the service
      return await this.missionActionsService.createMissionAction(createMissionActionDto, exerciseId, user);
    } catch (error) {
      if (error instanceof QueryFailedError && (error as any).code === '23505') {
        return;
      }

      throw new HttpException(
        { message: 'Failed to create mission action', error: error.message },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // @Get()
  // async getSkillsSummaryByExercise(@Param('exerciseId') exerciseId: string) {
  //   try {
  //     return await this.missionActionsService.getSkillsSummaryByExercise(exerciseId);
  //   } catch (error) {
  //     throw new HttpException(
  //       { message: 'Failed to retrieve skills summary', error: error.message },
  //       HttpStatus.INTERNAL_SERVER_ERROR,
  //     );
  //   }
  // }
}
