import { EmailService } from '@common/email.service';
import { PageDto } from '@common/paging/page.dto';
import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { User } from 'src/auth/entities/user.entity';
import { Customer } from 'src/customers/entities/customer.entity';
import { CreateLicenseDto } from './dto/create-license.dto';
import { LicensesService } from './licenses.service';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { checkAccess } from '@common/auth-utils';
import { IsNotEmpty } from 'class-validator';
import { IsNotEmptyPayload } from '@decorators/notEmpty.decorator';

@Controller('users/:userId/licenses')
@Roles(Role.RESELLER, Role.ADMIN)
export class UsersLicensesController {
  constructor(
    private readonly licensesService: LicensesService,
    private emailService: EmailService,
  ) {}

  @Post()
  async create(
    //This one creates the customer with default settings
    @Param('userId') userId: string,
    @Body() body: CreateLicenseDto,
    @AuthUser() user: User,
  ) {
    if (user.id !== userId) {
      throw new UnauthorizedException('Access denied');
    }

    const createdLicense = await this.licensesService.createCustomerWithDefaults(user, body);

    return createdLicense;
  }

  @Post(':licenseId/renewal')
  update(@Param('userId') userId: string, @Param('licenseId') licenseId: string, @AuthUser() user: User) {
    checkAccess(user, { userId });
    //Extends the expireAt time by one month
    return this.licensesService.extendExpireDate(licenseId);
  }

  @Patch(':licenseId')
  @IsNotEmptyPayload()
  patch(
    @Param('userId') userId: string,
    @Param('licenseId') licenseId: string,
    @Body() dto: UpdateLicenseDto,
    @AuthUser() user: User,
  ) {
    checkAccess(user, { userId });
    return this.licensesService.update(licenseId, dto, {
      serializeObject: true,
    });
  }

  @Roles(Role.ADMIN)
  @Post('test-email')
  async testEmail(@Body() body: CreateLicenseDto) {
    console.log('HAMADA');
    try {
      return await this.emailService.sendEmail({
        from: process.env.SMTP_DEMO_EMAIL, //operations@siminds.com
        to: body.email,
        subject: 'Your License Information',
        template: 'license-email-template', // Ensure this matches your email service's template reference
        context: {
          links: [{ expKey: 'bi_1', expName: 'CO2 In Photosynthesis', link: 'co2@gmail.com' }],
        },
      });
    } catch (error) {
      console.error(error);
    }
  }

  @Get()
  findAll(@Param('userId') userId: string, @Query() paging: PageDto, @AuthUser() user: User){
    checkAccess(user, { userId });
    return this.licensesService.findAllLicense(user.id);
  }

  @Get(':licenseId')
  async findOne(@Param('userId') userId: string, @Param('licenseId') licenseId: string): Promise<Customer> {
    return this.licensesService.findOneLicense(userId, licenseId); //find one is done here and in service
  }

  @Delete(':licenseId')
  remove(@Param('userId') userId: string, @Param('licenseId') licenseId: string, @AuthUser() user: User){
    checkAccess(user, { userId });
    return this.licensesService.removeLicense(user.id, licenseId);
  }
}
