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
import { AddSkillsToCourseDto } from './dto/add-skill-to-course.dto';
import { ActionSkill } from 'src/database/entities/actionSkills.entity';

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
    @InjectRepository(ActionSkill)
    private actionSkillRepository: Repository<ActionSkill>,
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
  async addSkillsToCourse(
    courseId: string,
    { skillsToAdd = [], skillsToRemove = [] }: AddSkillsToCourseDto,
    user: UserDto,
  ): Promise<CourseSkill[]> {
    // Validate the course exists
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      select: ['id'], // Only fetch the ID
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found.`);
    }

    // Collect all unique skill IDs to validate in one query
    const allSkillIds = [...new Set([...skillsToAdd, ...skillsToRemove])];

    if (allSkillIds.length > 0) {
      const validSkillCount = await this.skillRepository.count({
        where: { id: In(allSkillIds) },
      });

      // Ensure all provided skill IDs exist in the skills table
      if (validSkillCount !== allSkillIds.length) {
        throw new BadRequestException('Some skill IDs are invalid or do not exist.');
      }
    }

    // Fetch only the existing course-skill relations that are relevant
    const existingCourseSkills = await this.courseSkillRepository.find({
      where: {
        course: { id: courseId },
        skill: { id: In([...skillsToAdd, ...skillsToRemove]) },
      },
      relations: ['skill'], // Load skill relation to access skill IDs
    });

    // Filter out the relations that need to be removed
    const courseSkillsToRemove = existingCourseSkills.filter((cs) => skillsToRemove.includes(cs.skill.id));

    // Bulk delete outdated course-skill relations
    if (courseSkillsToRemove.length > 0) {
      await this.courseSkillRepository.remove(courseSkillsToRemove);
    }

    // Identify new skills to add by excluding already existing ones
    const existingSkillIds = new Set(existingCourseSkills.map((cs) => cs.skill.id));
    const newSkillsToAdd = skillsToAdd.filter((id) => !existingSkillIds.has(id));

    // Create and save new CourseSkill records in bulk
    if (newSkillsToAdd.length > 0) {
      const newCourseSkills = newSkillsToAdd.map((skillId) =>
        this.courseSkillRepository.create({ course, skill: { id: skillId }, createdBy: user.id }),
      );
      await this.courseSkillRepository.save(newCourseSkills);
    }

    // Return the updated list of course-skill relations
    return this.courseSkillRepository.find({
      where: { course: { id: courseId } },
      relations: ['skill'], // Ensure 'skill' relation is loaded
    });
  }

  // New method to get all skills under a course
  async getSkillsByCourse(courseId: string) {
    const courseSkills = await this.courseSkillRepository.find({
      where: { course: { id: courseId } },
      relations: ['skill'],
    });

    return courseSkills.map((courseSkill) => courseSkill.skill);
  }

  async getSkillSummaryByUserAndCourse(userId: string, courseId: string) {
    const result = await this.actionSkillRepository
      .createQueryBuilder('actionSkill')
      .innerJoin('actionSkill.missionAction', 'missionAction')
      .innerJoin('exercise_action', 'exerciseAction', 'exerciseAction.missionAction_id = missionAction.id')
      .innerJoin('exercise', 'exercise', 'exercise.id = exerciseAction.exercise_id')
      .innerJoin('student_course', 'studentCourse', 'studentCourse.id = exercise.studentCourse_id')
      .innerJoin('actionSkill.skill', 'skill')
      .where('studentCourse.user_id = :userId', { userId })
      .andWhere('studentCourse.course_id = :courseId', { courseId })
      .select('skill.id', 'skillId')
      .addSelect('skill.skillName', 'skillName')
      .addSelect('SUM(actionSkill.weight)', 'totalweight')
      .groupBy('skill.id')
      .addGroupBy('skill.skillName')
      .orderBy('totalweight', 'DESC')
      .getRawMany();

    if (!result.length) {
      throw new NotFoundException('No skills found for this user in the given course.');
    }

    return result;
  }

  async getSkillSummaryByUser(userId: string) {
    const result = await this.actionSkillRepository
      .createQueryBuilder('actionSkill')
      .innerJoin('actionSkill.missionAction', 'missionAction')
      .innerJoin('exercise_action', 'exerciseAction', 'exerciseAction.missionAction_id = missionAction.id')
      .innerJoin('exercise', 'exercise', 'exercise.id = exerciseAction.exercise_id')
      .innerJoin('student_course', 'studentCourse', 'studentCourse.id = exercise.studentCourse_id')
      .innerJoin('actionSkill.skill', 'skill')
      .where('studentCourse.user_id = :userId', { userId })
      // No course filter here
      .select('skill.id', 'skillId')
      .addSelect('skill.skillName', 'skillName')
      .addSelect('SUM(actionSkill.weight)', 'totalweight')
      .groupBy('skill.id')
      .addGroupBy('skill.skillName')
      .orderBy('totalweight', 'DESC')
      .getRawMany();

    if (!result.length) {
      throw new NotFoundException('No skills found for this user.');
    }

    return result;
  }

  async getSkillsPerExercise(courseId: string, labId: string, userId: string) {
    const rawResults = await this.actionSkillRepository
      .createQueryBuilder('actionSkill')
      .innerJoin('actionSkill.missionAction', 'missionAction')
      .innerJoin('exercise_action', 'exerciseAction', 'exerciseAction.missionAction_id = missionAction.id')
      .innerJoin('exercise', 'exercise', 'exercise.id = exerciseAction.exercise_id')
      .innerJoin('student_course', 'studentCourse', 'studentCourse.id = exercise.studentCourse_id')
      .innerJoin('course_lab', 'courseLab', 'courseLab.id = exercise.courseLab_id')
      .innerJoin('actionSkill.skill', 'skill')
      .where('studentCourse.user_id = :userId', { userId })
      .andWhere('studentCourse.course_id = :courseId', { courseId })
      .andWhere('courseLab.labId = :labId', { labId }) // ✅ Optimized lab filter
      .select('exercise.id', 'exerciseId')
      .addSelect('skill.id', 'skillId')
      .addSelect('skill.skillName', 'skillName')
      .addSelect('SUM(actionSkill.weight)', 'weight')
      .groupBy('exercise.id')
      .addGroupBy('skill.id')
      .addGroupBy('skill.skillName')
      .orderBy('exercise.id', 'ASC')
      .getRawMany();

    const grouped = rawResults.reduce((acc, row) => {
      const { exerciseId, skillId, skillName, weight } = row;
      if (!acc[exerciseId]) {
        acc[exerciseId] = {
          exerciseId,
          skills: [],
        };
      }
      acc[exerciseId].skills.push({ skillId, skillName, weight: Number(weight) });
      return acc;
    }, {});

    const result = Object.values(grouped);

    if (!result.length) {
      throw new NotFoundException('No skills found for this course, lab, and user.');
    }

    return result;
  }
}
