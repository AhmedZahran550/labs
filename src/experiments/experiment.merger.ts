import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { Experiment } from './entities/experiment.entity';
import { CreateScoreDto } from './../scores/dto/create-score.dto';

export class ExperimentMerger {
  private readonly exp: Experiment;
  private _course: CreateCourseDto;
  private _Score: CreateScoreDto;
  constructor(experiment: Experiment, score?: CreateScoreDto) {
    this.exp = { ...experiment };
    this._Score = score;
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
      if (
        updatedExp?.viewOnlyCondition &&
        updatedExp?.modes?.viewOnlyMode?.enabled
      ) {
        this._Score?.scoreHistory?.filter(
          (s) => s.totalScore < updatedExp.viewOnlyCondition?.threshold,
        )?.length >= updatedExp?.viewOnlyCondition.retries
          ? (updatedExp.modes.viewOnlyMode.enabled = true)
          : (updatedExp.modes.viewOnlyMode.enabled = false);
      }

      if (
        updatedExp?.testModeCondition &&
        updatedExp.modes?.testMode?.enabled
      ) {
        this._Score?.scoreHistory?.filter(
          (s) => s.totalScore >= updatedExp.testModeCondition?.threshold,
        )?.length >= updatedExp.testModeCondition?.retries
          ? (updatedExp.modes.testMode.enabled = true)
          : (updatedExp.modes.testMode.enabled = false);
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
 