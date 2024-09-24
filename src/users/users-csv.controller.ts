import { Controller, Post, Param, Body, UploadedFile, UseInterceptors, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersCSVService } from './users-csv.service';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import * as multer from 'multer';
import { UserDto } from '@common/models/user.model';

// Configure multer storage
const storage = multer.diskStorage({
  destination: './uploads', // Specify the folder to store uploaded files
  filename: (req, file, cb) => {
    const fileExtName = file.originalname.split('.').pop();
    const randomName = Array(32)
      .fill(null)
      .map(() => Math.round(Math.random() * 16).toString(16))
      .join('');
    cb(null, `${randomName}.${fileExtName}`);
  },
});

@Controller('users/csv')
@Roles(Role.ADMIN, Role.LMS_ADMIN)
export class UsersCSVUploadController {
  constructor(private readonly usersCSVUploadService: UsersCSVService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { storage }))
  async uploadCsv(
    @UploadedFile() file,
    @AuthUser() user: UserDto,
    @Body('headers') headers?: string[],
    @Body('noHeaders') noHeaders?: boolean,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (headers && !noHeaders) {
      throw new BadRequestException('If headers are provided, noHeaders must be true');
    }

    try {
      await this.usersCSVUploadService.processCsv(file.path, headers, noHeaders, user.id);
      return { message: 'File uploaded and processing started' };
    } catch (error) {
      console.error('Error processing CSV file:', error);
      throw new InternalServerErrorException(`Error processing CSV file: ${error.message}`);
    }
  }
}
