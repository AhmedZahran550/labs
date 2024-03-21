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
      } /*else if (!!this._course.experimentOptions.programming) {
        updatedExp.programming = {
          ...this.exp.programming,
        };
        updatedExp.programming.type =
          this._course.experimentOptions.programming.type;
      }*/
      if (
        !updatedExp.modes.excerciseMode.enabled &&
        !updatedExp.modes.accessibilityMode.enabled &&
        !updatedExp.modes.virtualMode.enabled
      ) {
        updatedExp.modes.viewOnlyMode.enabled = true;
        const Playtimes =
          this._Score?.scoreHistory?.filter((ex) => ex.mode === 'test')
            ?.length ?? 0;
        updatedExp.modes.testMode.enabled &&
        Playtimes < (updatedExp?.testModeCondition?.timesToPlay ?? 3)
          ? (updatedExp.modes.viewOnlyMode.enabled = false)
          : (updatedExp.modes.testMode.enabled = false);
        return updatedExp;
      }
      const exerciseModePlayTimes =
        this._Score?.scoreHistory?.filter((ex) => ex.mode === 'exercise') ?? [];
      if (
        exerciseModePlayTimes?.length < (updatedExp?.exercisePlayTimes ?? 3) &&
        updatedExp.modes.excerciseMode.enabled
      ) {
        updatedExp.modes.testMode.enabled = false;
        updatedExp.modes.viewOnlyMode.enabled = false;
        return updatedExp;
      } else {
        updatedExp.modes.excerciseMode.enabled = false;
        updatedExp.modes.viewOnlyMode.enabled = true;
        updatedExp.modes.testMode.enabled &&
        this._Score?.scoreHistory?.some(
          (h) => h.totalScore >= (updatedExp?.testModeCondition?.threshold ?? 75),
        ) &&
        this._Score?.scoreHistory?.filter((ex) => ex.mode === 'test')?.length <
          (updatedExp?.testModeCondition?.timesToPlay ?? 3)
          ? (updatedExp.modes.viewOnlyMode.enabled = false)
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
