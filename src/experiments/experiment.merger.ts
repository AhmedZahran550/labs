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
        updatedExp?.modes?.viewOnlyMode?.enabled &&
        (updatedExp?.viewOnlyCondition ||
          updatedExp?.modes?.accessibilityMode?.enabled)
      ) {
        updatedExp?.modes?.accessibilityMode?.enabled
          ? (updatedExp.modes.viewOnlyMode.enabled = true)
          : !this._Score?.scoreHistory ||
            this._Score?.scoreHistory
              .slice(0, updatedExp?.viewOnlyCondition.retries)
              .some(
                (s) => s.totalScore >= updatedExp.viewOnlyCondition?.threshold,
              )
          ? (updatedExp.modes.viewOnlyMode.enabled = false)
          : (updatedExp.modes.viewOnlyMode.enabled = true);
      }

      if (
        updatedExp?.testModeCondition &&
        updatedExp.modes?.testMode?.enabled
      ) {
        const playTimes = this._Score?.scoreHistory?.filter(
          (T) => T.mode === 'test',
        );
        if (playTimes &&playTimes?.length >= updatedExp?.testModeCondition.timesToPlay) {
          updatedExp.modes.testMode.enabled = false;
          updatedExp.modes.excerciseMode.enabled = true ;
        } else {
          !updatedExp.modes?.accessibilityMode?.enabled &&
          !updatedExp.modes?.excerciseMode?.enabled &&
          !updatedExp.modes?.viewOnlyMode?.enabled &&
          !updatedExp.modes?.virtualMode?.enabled
            ? (updatedExp.modes.testMode.enabled = true)
            : this._Score?.scoreHistory?.length &&
              this._Score?.scoreHistory
                .slice(0, updatedExp?.testModeCondition.retries)
                .some(
                  (s) =>
                    s.totalScore >= updatedExp.testModeCondition?.threshold,
                )
            ? (updatedExp.modes.testMode.enabled = true)
            : (updatedExp.modes.testMode.enabled = false);
        }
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
