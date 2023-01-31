import { IsEnum } from 'class-validator';

export enum ActionType {
  reset = 'reset',
  reassign = 'reassign',
}

export const ActionTypes = Object.values(ActionType).filter(
  (value) => typeof value === 'string',
);

export class CreateScoreActionsDto {
  @IsEnum(ActionTypes, {
    message: `invalid value, allowed are [${ActionTypes}]`,
  })
  action: typeof ActionType;
}
