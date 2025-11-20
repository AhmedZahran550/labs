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
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  async getTeacherDashboard(user: UserDto) {
    const teacherId = user.id;
    //Active Courses:
    // Value: Number of courses the teacher is currently teaching

    // Total Students:
    // Value: Total students across all teacher courses

    // Pending Assessments: (low priority)
    // Value: Number of assignments or quizzes awaiting grading/review under the teacher

    // Average Grade:
    // Value: Overall average grade for all  teacher courses

    // Recent courses:
    // Top Experiments:
    // recent feedbacks:
    // Pending tickets:
    const [stats, recentCourses, pendingTickets] = await Promise.all([
      this.getTeacherStats(teacherId),
      this.getRecentCourses(teacherId),
      this.getPendingTickets(teacherId),
    ]);

    return {
      activeCourses: Number(stats.activeCourses) || 0,
      totalStudents: Number(stats.totalStudents) || 0,
      averageGrade: stats.averageGrade ? parseFloat(parseFloat(stats.averageGrade).toFixed(2)) : 0,
      recentCourses,
      pendingTickets,
    };
  }

  private async getTeacherStats(teacherId: string) {
    const result = await this.courseRepository
      .createQueryBuilder('course')
      .select(
        'COUNT(DISTINCT CASE WHEN course.status = :status AND course.courseType = :courseType THEN course.id END)',
        'activeCourses',
      )
      .addSelect('COUNT(DISTINCT studentCourse.user_id)', 'totalStudents')
      .addSelect("AVG(CAST(exercise.score -> 'totalScore' ->> 'percentage' AS float))", 'averageGrade')
      .leftJoin('course.users', 'studentCourse')
      .leftJoin('studentCourse.exercises', 'exercise')
      .where('course.createdBy = :teacherId')
      .setParameters({
        teacherId,
        status: CourseStatus.ONLINE,
        courseType: 'course',
      })
      .getRawOne();

    return result;
  }

  private async getRecentCourses(teacherId: string): Promise<Course[]> {
    const page = await this.coursesService.findAllEntities({
      where: {
        createdBy: teacherId,
        courseType: 'course',
      },
      take: 5,
    });
    return page;
  }

  private async getPendingTickets(teacherId: string): Promise<Ticket[]> {
    const page = await this.ticketsService.findAllEntities({
      where: {
        user: { courses: { course: { createdBy: teacherId } } },
        status: TicketStatus.OPEN,
      },
      relations: ['user', 'course'],
      take: 5,
      order: {
        createdAt: 'DESC',
      },
    });
    return page;
  }
}
