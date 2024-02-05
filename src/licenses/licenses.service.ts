import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { License } from './entities/license.entity';
import { firestore } from '../firebase';
import { Page, PageDto } from '../common/paging/page.dto';
import { paginateFirestore } from '../common/paging/firebase.paging';
import { Customer } from 'src/customers/entities/customer.entity';
import { User } from 'src/auth/entities/user.entity';
const CUSTOMERS = 'customers';

@Injectable()
export class LicensesService {
  collection = firestore.collection(CUSTOMERS); 
  create(createLicenseDto: CreateLicenseDto) {
    return 'This action adds a new license';
  }
  
  findAll() {
    return `This action return all documents`;
  }

  findOne(id: string) {
    return `This action updates find one document`;
  }

  update(id: number, updateLicenseDto: UpdateLicenseDto) {
    return `This action updates a #${id} license`;
  }

  remove(id: number) {
    return `This action removes a #${id} license`;
  }

  async findAllLicense(userId: string, paging?: PageDto): Promise<Customer[]> {
    try {
      const query = this.collection.where('customer.id', '==', userId);
      const page: Page<Customer> = await paginateFirestore<Customer>(
        query,
        paging,
        doc => doc.data() as Customer // Assuming you have a mapper for the Customer entity
      );
      return page.items;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async findOneLicense(userId: string, licenseId: string, user: User): Promise<Customer> {
    try {
      // Get the specific customer with the provided licenseId and matching user's customer.id
      const customerDoc = await this.collection
        .where('customer.id', '==', userId)
        .where('id', '==', licenseId)
        .get();

      if (customerDoc.empty) {
        // Handle the case when the customer with the specified licenseId is not found or doesn't match the user
        // You can throw an exception or handle it as needed
        // For now, I'll throw a NotFoundException as an example
        throw new NotFoundException('Customer not found or access denied');
      }

      // Assuming you have a mapper for the Customer entity
      const customer = customerDoc.docs[0].data() as Customer;

      return customer;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}