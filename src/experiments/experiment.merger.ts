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
      // if (
      //   !(
      //     this.exp?.programming?.enabled === true &&
      //     this._course.experimentOptions?.programming?.enabled === true
      //   )
      // ) {
      //   delete updatedExp.programming;
      // } else if (!!this._course.experimentOptions.programming) {
      //   updatedExp.programming = {
      //     ...this.exp.programming,
      //   };
      //   updatedExp.programming.type =
      //     this._course.experimentOptions.programming.type;
      // }
      // Check if programming is enabled in this.exp (lab)
      if (this.exp?.programming?.enabled) {
        updatedExp.programming = {
          ...this.exp.programming,
        };
        updatedExp.programming.enabled = this.exp.programming.enabled, // Use programming enabled from this.exp
        updatedExp.programming.type = this.exp.programming.type; // Use programming type from this.exp
      } else if (!this.exp?.programming) {
        if (!this._course.experimentOptions?.programming?.enabled) {
          //If programming object is not present in this.exp and in experimentOptions is false, then delete the programming
          delete updatedExp.programming;
        } else {
          // If programming object is not present in this.exp and in experimentOptions is true use programming options from experimentOptions
          updatedExp.programming = {
            ...this.exp.programming,
          };
          updatedExp.programming.enabled = this._course.experimentOptions.programming?.enabled, // Use programming enabled from experimentOptions if provided
          updatedExp.programming.type = this._course.experimentOptions.programming?.type; // Use programming type from experimentOptions if provided
        }
      } else if (!this.exp?.programming?.enabled) {
        // If programming is not enabled in this.exp remove programming from this.exp
        delete updatedExp.programming;
      }
      if (
        !updatedExp.modes.excerciseMode.enabled &&
        !updatedExp.modes.accessibilityMode.enabled &&
        !updatedExp.modes.virtualMode.enabled
      ) {
        updatedExp.modes.viewOnlyMode.enabled = true;
        const Playtimes = this._Score?.scoreHistory?.filter((ex) => ex.mode === 'test')?.length ?? 0;
        updatedExp.modes.testMode.enabled && Playtimes < (updatedExp?.testModeCondition?.timesToPlay ?? 3)
          ? (updatedExp.modes.viewOnlyMode.enabled = false)
          : (updatedExp.modes.testMode.enabled = false);
        return updatedExp;
      }
      const exerciseModePlayTimes = this._Score?.scoreHistory?.filter((ex) => ex.mode === 'exercise') ?? [];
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
        this._Score?.scoreHistory?.some((h) => h.totalScore >= (updatedExp?.testModeCondition?.threshold ?? 75)) &&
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
