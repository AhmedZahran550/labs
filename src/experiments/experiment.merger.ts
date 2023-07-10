import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { Experiment } from './entities/experiment.entity';

export class ExperimentMerger {
  private readonly exp: Experiment;
  private readonly updatedExp: Experiment;
  private _course: CreateCourseDto;
  constructor(experiment: Experiment) {
    this.exp = { ...experiment };
  }

  course(course: CreateCourseDto): ExperimentMerger {
    this._course = course;
    return this;
  }

  private mergeCourse(): Experiment {
    try {
      const updatedExp = { ...this.exp, ...this._course.experimentOptions };
      if (
        !(
          this.exp?.programming?.enabled === true &&
          this._course.experimentOptions?.programming?.enabled === true
        )
      ) {
        delete updatedExp.programming;
      } else if (!!this._course.experimentOptions.programming) {
        updatedExp.programming = {
          ...this.exp.programming,
        };
        updatedExp.programming.type =
          this._course.experimentOptions.programming.type;
      }
      return updatedExp;
    } catch (error) {
      return this.exp;
    }
  }

  build(): Experiment {
    const updatedexp = this.mergeCourse();
    return updatedexp;
  }
}
