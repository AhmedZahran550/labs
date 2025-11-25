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
    const [dashboardData, metrics] = await Promise.all([
      this.getTeacherRecentData(teacherId),
      this.getTeacherMetrics(teacherId),
    ]);

    return { ...dashboardData, ...metrics };
  }
  private async getTeacherRecentData(teacherId: string) {
    const entityManager = this.courseRepo.manager;

    const result = await entityManager.query(
      `
    WITH 
    recent_courses AS (
      SELECT 
        'course' as type,
        json_build_object(
          'id', c.id,
          'title', c.name,
          'description', c.desc,
          'createdAt', c.created_at,
          'updatedAt', c.updated_at
        ) as data
      FROM course c
      WHERE c.created_by = $1
      ORDER BY c.created_at DESC
      LIMIT 5
    ),
      recent_feedbacks AS (
        SELECT 
          'feedback' as type,
          json_build_object(
            'id', fb.id,
            'feedback', fb.feedback,
            'rating', fb.rate,
            'createdAt', fb.created_at,
            'updatedAt', fb.updated_at,
            'user', json_build_object('id', u.id, 'name', u."firstName")
          ) as data
        FROM feedback fb
        INNER JOIN "user" u ON fb.user_id = u.id
        WHERE u.id IN (
          SELECT DISTINCT sc.user_id 
          FROM student_course sc
          INNER JOIN course c ON sc.course_id = c.id
          WHERE c.created_by = $1
        )
        ORDER BY fb.created_at DESC
        LIMIT 5
      ),
    pending_tickets AS (
      SELECT 
        'ticket' as type,
        json_build_object(
          'id', t.id,
          'subject', t.subject,
          'description', t.description,
          'status', t.status,
          'createdAt', t.created_at,
          'updatedAt', t.updated_at,
          'user', json_build_object('id', u.id, 'name', u."firstName"),
          'course', json_build_object('id', c.id, 'title', c.name)
        ) as data
      FROM tickets t
      INNER JOIN course c ON t.course_id = c.id
      INNER JOIN "user" u ON t.user_id = u.id
      WHERE c.created_by = $1
        AND t.status = $2
      ORDER BY t.created_at ASC
      LIMIT 5
    ),
      top_expirments AS (
        SELECT type, data
        FROM (
          SELECT DISTINCT ON (l.id)
            'expirment' as type,
            json_build_object(
              'id', l.id,
              'subject', l.subject,
              'name', l.name,
              'type', l.type,
              'score', ex.score -> 'totalScore' ->> 'percentage'
            ) as data,
            -- We extract the score here so we can sort by it in the outer query
            CAST(ex.score -> 'totalScore' ->> 'percentage' AS float) as numeric_score
          FROM lab l
          INNER JOIN course_lab cl ON l.id = cl."labId"
          INNER JOIN exercise ex ON cl.id = ex."courseLab_id"
          INNER JOIN course c ON cl."courseId" = c.id
          WHERE c.created_by = $1
          -- 1. Group by ID first, then keep the highest score for that ID
          ORDER BY l.id, numeric_score DESC NULLS LAST
        ) unique_labs
        -- 2. Now find the global Top 10 among the unique labs
        ORDER BY numeric_score DESC NULLS LAST
        LIMIT 5
      )
    SELECT 
      json_build_object(
        'top_expirments', (SELECT json_agg(data) FROM top_expirments),
        'recentCourses', (SELECT json_agg(data) FROM recent_courses),
        'recentFeedbacks', (SELECT json_agg(data) FROM recent_feedbacks),
        'pendingTickets', (SELECT json_agg(data) FROM pending_tickets)
      ) as result
  `,
      [teacherId, TicketStatus.OPEN],
    );

    return result[0].result;
  }
  private async getTeacherMetrics(teacherId: string) {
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

  async getStudentDashboard(studentId: string) {
    const [metrics] = await Promise.all([this.getStudentMetrics(studentId)]);
    return { ...metrics };
  }
  private async getStudentMetrics(studentId: string) {
    const result = await this.courseRepo
      .createQueryBuilder('course')
      .leftJoin('course.users', 'sc')
      .leftJoin('sc.exercises', 'ex')
      .where('sc.user_id = :studentId', { studentId })
      .select([
        // Count enrolled courses (unchanged)
        `COUNT(DISTINCT CASE WHEN course.status = 'online' THEN course.id END) as enrolled_courses`,
        // Calculate average grade (unchanged)
        `AVG(CAST(ex.score -> 'totalScore' ->> 'percentage' AS float)) as average_grade`,

        // Calculate individual Badge Counts for each skill
        `SUM(CASE WHEN CAST(ex.score -> 'technicalSkills' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as technical_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'scientificThinking' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as scientific_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'dataAnalysis' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as data_analysis_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'application' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as application_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'codingSkills' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as coding_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'timeManagement' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as time_management_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'timeDiscipline' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as time_discipline_badges`,
        `SUM(CASE WHEN CAST(ex.score -> 'exploration' ->> 'showBadge' AS BOOLEAN) = TRUE THEN 1 ELSE 0 END) as exploration_badges`,
      ])
      .getRawOne();

    // Helper to safely parse an integer or return 0
    const parseBadgeCount = (value: string | undefined): number => parseInt(value || '0', 10);

    return {
      enrolledCourses: parseBadgeCount(result?.enrolled_courses),
      averageGrade: parseFloat(result?.average_grade || '0'),
      badges: {
        // Individual badge counts
        technicalBadges: parseBadgeCount(result?.technical_badges),
        scientificBadges: parseBadgeCount(result?.scientific_badges),
        dataAnalysisBadges: parseBadgeCount(result?.data_analysis_badges),
        applicationBadges: parseBadgeCount(result?.application_badges),
        codingBadges: parseBadgeCount(result?.coding_badges),
        timeManagementBadges: parseBadgeCount(result?.time_management_badges),
        timeDisciplineBadges: parseBadgeCount(result?.time_discipline_badges),
        explorationBadges: parseBadgeCount(result?.exploration_badges),
      },
    };
  }
}
