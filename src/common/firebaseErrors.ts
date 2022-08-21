import { NotFoundException } from '@nestjs/common';

function mapError(error: Error) {
  if ((error as any).code === 5) {
    throw new NotFoundException('Resource not found');
  }
  throw error;
}

export { mapError };
