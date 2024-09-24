import { CreateCourseDto } from 'src/courses/dto/create-course.dto';
import { Experiment } from './entities/experiment.entity';
import { CreateScoreDto } from '../exercises/dto/create-score.dto';
import { Course } from 'src/database/entities/course.entity';
import { isLabProgrammingOverridden } from './experiments.service';

export class ExperimentMerger {
  private readonly exp: Experiment;
  private _course: Course;
  private _Scores: CreateScoreDto[];
  constructor(experiment: Experiment, scores?: CreateScoreDto[]) {
    this.exp = { ...experiment };
    this._Scores = scores;
  }

  course(course: Course): ExperimentMerger {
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

      // If the programming wasn't overriden by the course lab, it follows the course configurations
      // If programming is disabled in the overriden course lab, it will disabled even if course programming is enabled
      // If programming is enabled in the overriden course lab, it will enabled even if course programming is disabled
      // Handle programming logic based on lab and course configurations
      if (this.exp?.programming?.enabled && isLabProgrammingOverridden()) {
        updatedExp.programming = {
          ...this.exp.programming,
          enabled: this.exp.programming.enabled, // Use programming enabled from this.exp
          type: this.exp.programming.type, // Use programming type from this.exp
        };
      } else if (
        !this.exp?.programming?.enabled ||
        (!this._course.experimentOptions.programming?.enabled && !isLabProgrammingOverridden())
      ) {
        updatedExp.programming = {
          ...this.exp.programming,
          enabled: false,
        };
      } else if (!isLabProgrammingOverridden()) {
        updatedExp.programming = {
          ...this.exp.programming,
          enabled: this._course.experimentOptions.programming?.enabled, // Use programming enabled from this course
          type: this._course.experimentOptions.programming?.type, // Use programming type from this course
        };
      }
      if (
        !updatedExp.modes.excerciseMode.enabled &&
        !updatedExp.modes.accessibilityMode.enabled &&
        !updatedExp.modes.virtualMode.enabled
      ) {
        updatedExp.modes.viewOnlyMode.enabled = true;
        const Playtimes = this._Scores?.filter((ex) => ex.mode === 'test')?.length ?? 0;
        updatedExp.modes.testMode.enabled && Playtimes < (updatedExp?.testModeCondition?.timesToPlay ?? 3)
          ? (updatedExp.modes.viewOnlyMode.enabled = false)
          : (updatedExp.modes.testMode.enabled = false);
        return updatedExp;
      }
      const exerciseModePlayTimes = this._Scores?.filter((ex) => ex.mode === 'exercise') ?? [];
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
        this._Scores?.some((h) => h.totalScore.percentage >= (updatedExp?.testModeCondition?.threshold ?? 75)) &&
        this._Scores?.filter((ex) => ex.mode === 'test')?.length <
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
