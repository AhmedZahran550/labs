import { AppError } from '@common/error-response';
import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { EntityNotFoundError } from 'typeorm';

//https://hackage.haskell.org/package/postgresql-error-codes-1.0.1/docs/PostgreSQL-ErrorCodes.html
export enum ErrorCode {
  UNIQUE_VOILATION = '23505',
  FORIGN_KEY_VOILATION = '23503',
  CHECK_VOILATION = '23514',
  INVALID_TEXT_REPRESENTATION = '22P02',
  NOT_NULL_CONSTRAINT = '23502',
}

export enum ErrorGroup {
  INTIGRITY_CONSTRAINT_VIOLATION = 'INTIGRITY_CONSTRAINT_VIOLATION',
}

// export const dbErrors: DBError = [
//   {
//     code: ErrorCode.UNIQUE_VOILATION,
//     message: 'Unique constraint violation',
//     category: ErrorGroup.INTIGRITY_CONSTpRAINT_VIOLATION,
//   },
// ];

function handleError(error: any) {
  if(error instanceof EntityNotFoundError){
    throw new NotFoundException("Resource Not Found")
  }
  const code = (error as any).code;

  if (!code) {
    throw error;
  }
  let message = error.message;
  switch (code) {
    case ErrorCode.UNIQUE_VOILATION:
      // dbError.category = ErrorGroup.INTIGRITY_CONSTRAINT_VIOLATION;
      const fieldlastIndex = error.detail.indexOf(')');
      const property = (error.detail as string).substring(5, fieldlastIndex);
      message = [
        {
          property,
          message: `${property} already exists`,
        },
      ];
      throw new ConflictException(message);
    case ErrorCode.NOT_NULL_CONSTRAINT:
      message = [
        {
          // property,
          message,
        },
      ];
      throw new BadRequestException(message);
    case ErrorCode.FORIGN_KEY_VOILATION:
    case ErrorCode.INVALID_TEXT_REPRESENTATION:
      message = [
        {
          // property,
          message,
        },
      ];
      throw new BadRequestException(message);
    case ErrorCode.FORIGN_KEY_VOILATION:
      throw new BadRequestException(message);
  }
  throw error;
}

function getError(error: any): AppError {
  const errorCode = (error as any).code;
  if (!errorCode) {
    throw error;
  }
  const message = error.message;
  let property;
  let errors;
  switch (errorCode) {
    case ErrorCode.UNIQUE_VOILATION:
      // dbError.category = ErrorGroup.INTIGRITY_CONSTRAINT_VIOLATION;
      const fieldlastIndex = error.detail.indexOf('")');
      property = (error.detail as string).substring(6, fieldlastIndex);
      errors = [
        {
          property,
          message: `${property} already exists`,
        },
      ];
      return {
        errorCode,
        message,
        statusCode: HttpStatus.CONFLICT,
        errors,
      };
    case ErrorCode.INVALID_TEXT_REPRESENTATION:
      errors = [
        {
          // property,
          message,
        },
      ];
      return {
        errorCode,
        message,
        statusCode: HttpStatus.BAD_REQUEST,
        errors,
      };
    case ErrorCode.NOT_NULL_CONSTRAINT:
      property = (error as any).column;
      errors = [
        {
          property,
          message,
        },
      ];
      return {
        errorCode,
        message,
        statusCode: HttpStatus.BAD_REQUEST,
        errors,
      };
    case ErrorCode.FORIGN_KEY_VOILATION:
      property = (error as any).column;
      errors = [
        {
          property,
          message,
        },
      ];
      return {
        errorCode,
        message,
        statusCode: HttpStatus.BAD_REQUEST,
        errors,
      };
  }
  // throw error;
}

export { getError, handleError };
