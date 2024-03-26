import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { LeaderboardsService } from './leaderboards.service';
import { CreateLeaderboardDto } from './dto/create-leaderboard.dto';
import { UpdateLeaderboardDto } from './dto/update-leaderboard.dto';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { APIOptions } from '@common/api.options';

@Controller('leaderboards')
@Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LEARNER)
export class LeaderboardsController {
  constructor(private readonly leaderboardsService: LeaderboardsService) {}

  @Post()
  create(@Body() createLeaderboardDto: CreateLeaderboardDto) {
    return this.leaderboardsService.create(createLeaderboardDto);
  }

  @Get()
  async findAll(@Query('sortBy') sortBy = 'total') {
    try {
      let field = 'score.total';
      if (sortBy !== 'total') {
        field = 'score.skills.' + sortBy;
      }
      return await this.leaderboardsService.findAll({
        sort: [
          {
            field,
            direction: 'desc',
          },
        ],
      });
    } catch (error) {
      console.error(error);
    }
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leaderboardsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLeaderboardDto: UpdateLeaderboardDto) {
    return this.leaderboardsService.update(id, updateLeaderboardDto);
  }

  catch(error) {
    console.error(error);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leaderboardsService.remove(id);
  }
}
