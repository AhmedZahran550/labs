import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDto } from 'src/common/models/user.model';
import { CoursesService } from 'src/courses/courses.service';
import { Course, CourseStatus } from 'src/database/entities/course.entity';
import { Exercise } from 'src/database/entities/exercise.entity';
import { Feedback } from 'src/database/entities/feedback.entity';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { Ticket, TicketStatus } from 'src/database/entities/tickets.entity';
import { User } from 'src/database/entities/user.entity';
import { TicketsService } from 'src/tickets/tickets.service';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Course)
    private courseRepo: Repository<Course>,
    @InjectRepository(StudentCourse)
    private studentCourseRepo: Repository<StudentCourse>,
    @InjectRepository(Ticket)
    private ticketRepo: Repository<Ticket>,
    @InjectRepository(Feedback)
    private feedbackRepo: Repository<Feedback>,
    @InjectRepository(Exercise)
    private exerciseRepo: Repository<Exercise>,
  ) {}

  async getTeacherDashboard(teacherId: string) {
    // Single aggregated query for main metrics
    const metrics = await this.getAggregatedMetrics(teacherId);

    // Parallel queries for list data only
    const [recentCourses, topExperiments, recentFeedbacks, pendingTickets] = await Promise.all([
      this.getRecentCourses(teacherId),
      this.getTopExperiments(teacherId),
      this.getRecentFeedbacks(teacherId),
      this.getPendingTickets(teacherId),
    ]);

    return {
      activeCourses: metrics.activeCourses,
      totalStudents: metrics.totalStudents,
      pendingAssessments: metrics.pendingAssessments,
      averageGrade: metrics.averageGrade,
      recentCourses,
      topExperiments,
      recentFeedbacks,
      pendingTickets,
    };
  }

  private async getAggregatedMetrics(teacherId: string) {
    // Single query to get all aggregate metrics
    const result = await this.courseRepo
      .createQueryBuilder('course')
      .leftJoin('course.users', 'sc')
      .leftJoin('sc.exercises', 'ex')
      .where('course.createdBy = :teacherId', { teacherId })
      .select([
        `COUNT(DISTINCT CASE WHEN course.status = 'online' THEN course.id END) as active_courses`,
        'COUNT(DISTINCT sc.user_id) as total_students',
        // 'COUNT(CASE WHEN ex.status = :pending THEN 1 END) as pendingAssessments',
        `AVG(CAST(ex.score -> 'totalScore' ->> 'percentage' AS float)) as average_grade`,
      ])
      .getRawOne();
    return {
      activeCourses: parseInt(result?.active_courses || '0', 10),
      totalStudents: parseInt(result?.total_students || '0', 10),
      pendingAssessments: parseInt(result?.pendingAssessments || '0', 10),
      averageGrade: parseFloat(result?.average_grade || '0'),
    };
  }

  private async getRecentCourses(teacherId: string, limit = 5) {
    return this.courseRepo.find({
      where: { createdBy: teacherId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  private async getTopExperiments(teacherId: string, limit = 5) {
    return this.exerciseRepo
      .createQueryBuilder('ex')
      .innerJoin('ex.studentCourse', 'sc')
      .innerJoin('sc.course', 'course')
      .addSelect(`CAST(ex.score -> 'totalScore' ->> 'percentage' AS float)`, 'score_percentage')
      .where('course.createdBy = :teacherId', { teacherId })
      .orderBy('score_percentage', 'DESC', 'NULLS LAST')
      .addOrderBy('ex.createdAt', 'DESC')
      .take(limit)
      .getMany();
  }

  private async getRecentFeedbacks(teacherId: string, limit = 5) {
    return this.feedbackRepo
      .createQueryBuilder('fb')
      .innerJoin('fb.user', 'user')
      .innerJoin(StudentCourse, 'sc', 'sc.user_id = user.id')
      .innerJoin('sc.course', 'course')
      .where('course.createdBy = :teacherId', { teacherId })
      .orderBy('fb.createdAt', 'DESC')
      .take(limit)
      .getMany();
  }

  private async getPendingTickets(teacherId: string, limit = 10) {
    return this.ticketRepo.find({
      where: {
        course: { createdBy: teacherId },
        status: TicketStatus.OPEN,
      },
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['user', 'course'],
    });
  }
}
