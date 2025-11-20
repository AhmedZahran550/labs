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
    const dashboardData = await this.courseRepo
      .createQueryBuilder('course')
      .leftJoin('course.users', 'sc')
      .leftJoin('sc.exercises', 'ex')
      .leftJoin('sc.user', 'student')
      .leftJoin('student.feedbacks', 'fb')
      .leftJoin('student.tickets', 'ticket')
      .where('course.createdBy = :teacherId', { teacherId })
      .andWhere('course.status = :status', { status: CourseStatus.ONLINE })
      .select([
        // Metrics
        'COUNT(DISTINCT course.id) as activeCourses',
        'COUNT(DISTINCT sc.user_id) as totalStudents',
        // `COUNT(CASE WHEN ex.submitted_at IS NOT NULL AND ex.graded_at IS NULL THEN 1 END) as pendingAssessments`,
        `AVG(CAST(ex.score -> 'totalScore' ->> 'percentage' AS FLOAT)) as averageGrade`,

        // Recent courses (as JSON)
        `(
        SELECT json_agg(recent_courses)
        FROM (
          SELECT c.id, c.name, c.desc, c.created_at as "createdAt"
          FROM course c
          WHERE c.created_by = :teacherId
          ORDER BY c.created_at DESC
          LIMIT 5
        ) recent_courses
      ) as recentCourses`,

        // Recent feedbacks (as JSON)
        `(
        SELECT json_agg(recent_feedbacks)
        FROM (
          SELECT fb.id, fb.feedback, fb.rate, fb.created_at as "createdAt"
          FROM feedback fb
          INNER JOIN "user" u ON fb.user_id = u.id
          INNER JOIN student_course sc ON sc.user_id = u.id
          INNER JOIN course c ON sc.course_id = c.id
          WHERE c.created_by = $1
          ORDER BY fb.created_at DESC
          LIMIT 5
        ) recent_feedbacks
      ) as recentFeedbacks`,
      ])
      .setParameter(teacherId, teacherId)
      .getRawOne();

    // Parse the JSON fields
    return {
      activeCourses: parseInt(dashboardData.activecourses || '0', 10),
      totalStudents: parseInt(dashboardData.totalstudents || '0', 10),
      pendingAssessments: parseInt(dashboardData.pendingAssessments || '0', 10),
      averageGrade: parseFloat(dashboardData.averagegrade || '0'),
      recentCourses: dashboardData.recentcourses || '[]',
      recentFeedbacks: dashboardData.recentfeedbacks || '[]',
      // You can add similar subqueries for other data
    };
  }
}
