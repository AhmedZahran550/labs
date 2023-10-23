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
      const exerciseModePlayTimes =
        this._Score?.scoreHistory?.filter((ex) => ex.mode === 'exercise') ?? [];

      if (exerciseModePlayTimes?.length >= updatedExp?.exercisePlayTImes) {
        updatedExp.modes.excerciseMode.enabled = false;
        if (
          this._Score?.scoreHistory?.some(
            (h) => h.totalScore >= updatedExp?.testModeCondition?.threshold,
          ) &&
          this._Score?.scoreHistory?.filter((ex) => ex.mode === 'test').length <
            updatedExp?.testModeCondition?.timesToPlay
        ) {
          updatedExp.modes.testMode.enabled = true;
          !updatedExp.modes.accessibilityMode.enabled &&
            (updatedExp.modes.viewOnlyMode.enabled = false);
        } else {
          updatedExp.modes.testMode.enabled = false;
          updatedExp.modes.viewOnlyMode.enabled = true;
        }
      } else {
        !updatedExp.modes.accessibilityMode.enabled &&
          (updatedExp.modes.viewOnlyMode.enabled = false);
        updatedExp.modes.testMode.enabled = false;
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
