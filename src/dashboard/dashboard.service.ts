import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDto } from 'src/common/models/user.model';
import { CoursesService } from 'src/courses/courses.service';
import { Course, CourseStatus } from 'src/database/entities/course.entity';
import { Exercise } from 'src/database/entities/exercise.entity';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { Ticket, TicketStatus } from 'src/database/entities/tickets.entity';
import { TicketsService } from 'src/tickets/tickets.service';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly ticketsService: TicketsService,
    @InjectRepository(StudentCourse)
    private readonly studentCourseRepository: Repository<StudentCourse>,
    @InjectRepository(Exercise)
    private readonly exerciseRepository: Repository<Exercise>,
  ) {}

  async getTeacherDashboard(user: UserDto) {
    const teacherId = user.id;

    const [activeCourses, totalStudents, averageGrade, recentCourses, pendingTickets] = await Promise.all([
      this.getActiveCoursesCount(teacherId),
      this.getTotalStudentsCount(teacherId),
      this.getAverageGrade(teacherId),
      this.getRecentCourses(teacherId),
      this.getPendingTickets(teacherId),
    ]);

    return {
      activeCourses,
      totalStudents,
      averageGrade: averageGrade || 0,
      recentCourses,
      pendingTickets,
    };
  }

  private async getActiveCoursesCount(teacherId: string): Promise<number> {
    return this.coursesService.count({
      where: {
        createdBy: teacherId,
        status: CourseStatus.ONLINE,
        courseType: 'course',
      },
    });
  }

  private async getTotalStudentsCount(teacherId: string): Promise<number> {
    const result = await this.studentCourseRepository
      .createQueryBuilder('studentCourse')
      .innerJoin('studentCourse.course', 'course')
      .where('course.createdBy = :teacherId', { teacherId })
      .select('COUNT(DISTINCT studentCourse.user_id)', 'count')
      .getRawOne();
    return Number(result.count) || 0;
  }

  private async getAverageGrade(teacherId: string): Promise<number> {
    const result = await this.exerciseRepository
      .createQueryBuilder('exercise')
      .innerJoin('exercise.studentCourse', 'studentCourse')
      .innerJoin('studentCourse.course', 'course')
      .where('course.createdBy = :teacherId', { teacherId })
      .select("AVG(CAST(exercise.score -> 'totalScore' ->> 'percentage' AS float))", 'average')
      .getRawOne();

    return result.average ? parseFloat(result.average.toFixed(2)) : 0;
  }

  private async getRecentCourses(teacherId: string): Promise<Course[]> {
    const page = await this.coursesService.findAll({
      where: {
        createdBy: teacherId,
        courseType: 'course',
      },
      order: {
        createdAt: 'DESC',
      },
      take: 5,
    });
    return page.data;
  }

  private async getPendingTickets(teacherId: string): Promise<Ticket[]> {
    const page = await this.ticketsService.findAll({
      where: {
        course: { createdBy: teacherId },
        status: TicketStatus.OPEN,
      },
      relations: ['user', 'course'],
      take: 5,
      order: {
        createdAt: 'DESC',
      },
    });
    return page.data;
  }
}
