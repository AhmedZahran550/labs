import { DBService } from 'src/database/db.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { CreateCourseDto } from './dto/create-course.dto';
import { Course } from 'src/database/entities/course.entity';
import { User } from 'src/database/entities/user.entity';
import { Page, QueryOptions } from 'src/database/query-options';
import { paginate } from 'nestjs-paginate';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { CourseLab } from 'src/database/entities/courseLab.entity';
import { CourseSkill } from 'src/database/entities/courseSkill.entity';
import { Skill } from 'src/database/entities/skills.entity';
import { UserDto } from '@common/models/user.model';

@Injectable()
export class CoursesService extends DBService<Course, CreateCourseDto> {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(StudentCourse)
    private readonly studentCourseRepository: Repository<StudentCourse>,
    @InjectRepository(Skill)
    private readonly skillRepository: Repository<Skill>,
    @InjectRepository(CourseSkill)
    private readonly courseSkillRepository: Repository<CourseSkill>,
  ) {
    super(courseRepository);
  }

  async findCoursesByCustomer(customerId: string, query: QueryOptions<Course>) {
    // Get all courses created by users under the same customer
    const usersUnderCustomer = await this.userRepository.find({
      where: {
        customer: { id: customerId },
      },
    });

    const userIds = usersUnderCustomer.map((user) => user.id);

    // Construct the 'where' condition using In() for userIds
    const where: FindOptionsWhere<Course> = {
      createdBy: In(userIds),
      courseType: 'course',
      ...query.filter, // include any additional filters from the query
    };

    // Use the default findAll method with where conditions
    return this.findAll({ ...query, where });
  }

  async findAllWithStats(query: QueryOptions<Course>): Promise<{ data: any[]; meta: any }> {
    // Ensure `teacherId` is a string, not an array
    const teacherId = query.filter.userId;

    // Create a QueryBuilder for the courses with pagination
    const queryBuilder = this.courseRepository
      .createQueryBuilder('course')
      .where('course.createdBy = :teacherId', { teacherId })
      .andWhere('course.courseType = :courseType', { courseType: 'course' });

    try {
      // Apply pagination using the paginate function with 3 arguments
      const paginatedResults = await paginate(query, queryBuilder, this.queryConfig);

      // Extract all course IDs from the paginated results
      const courseIds = paginatedResults.data.map((course) => course.id);

      // If no courses are found, return an empty result early
      if (courseIds.length === 0) {
        return {
          data: [],
          meta: paginatedResults.meta,
        };
      }

      // Fetch the number of students for each course
      const studentCounts = await this.studentCourseRepository
        .createQueryBuilder('studentCourse')
        .select('studentCourse.course_id', 'courseId')
        .addSelect('COUNT(DISTINCT studentCourse.user_id)', 'studentCount')
        .where('studentCourse.course_id IN (:...courseIds)', { courseIds })
        .groupBy('studentCourse.course_id')
        .getRawMany();

      // Create a map for easy lookup of student counts
      const studentCountsMap = new Map(studentCounts.map((sc) => [sc.courseId, Number(sc.studentCount)]));

      // Map the courses with student counts and use `numberOfLabs` from the `course` entity
      const coursesWithStats = paginatedResults.data.map((course) => {
        const studentCount = studentCountsMap.get(course.id) || 0;
        const labCount = course.numberOfLabs || 0; // Use `numberOfLabs` from the course entity

        return {
          ...course,
          studentCount,
          labCount,
        };
      });

      // Return the data and meta like in your other example
      return {
        data: coursesWithStats,
        meta: paginatedResults.meta,
      };
    } catch (error) {
      console.error('Error fetching courses with stats:', error);
      throw new Error('Could not fetch courses with statistics. Please try again later.');
    }
  }

  // Method to add skills to a course
  async addSkillsToCourse(courseId: string, skillIds: string[], user: UserDto): Promise<CourseSkill[]> {
    // Validate the course exists
    const course = await this.courseRepository.findOne({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found.`);
    }

    // Validate the skills exist
    const skills = await this.skillRepository.find({ where: { id: In(skillIds) } });
    if (skills.length !== skillIds.length) {
      throw new BadRequestException('Some skill IDs are invalid or do not exist.');
    }

    console.log(skills);

    // Create CourseSkill entries
    const courseSkills = skills.map((skill) =>
      this.courseSkillRepository.create({ course, skill, createdBy: user.id }),
    );
    return await this.courseSkillRepository.save(courseSkills);
  }
}
