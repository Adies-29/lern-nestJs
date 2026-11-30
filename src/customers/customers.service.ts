import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { Customer } from './entities/customer.entity.js';

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>
    ) {}

    //menampilkan semua data customer beserta daftar alamatnya
    async findAll(): Promise<Customer[]> {
        return await this.customerRepository.find({
            relations: { addresses: true },
            order: { createdAt: 'DESC' }
        });
    }

    //menampilkan data customer berdasarkan id
    async findById(id: string): Promise<Customer> {
        const customer = await this.customerRepository.findOne({
            where: { id },
            relations: { addresses: true }
        });

        if (!customer) {
            throw new NotFoundException(`Customer ${id} tidak ditemukan`);
        }

        return customer;
    }

    //menyimpan data customer baru
    async create(customer: CreateCustomerDto): Promise<Customer> {
        const newCustomer = this.customerRepository.create(customer);

        return await this.customerRepository.save(newCustomer);
    }

    //mengubah data customer berdasarkan id
    async update(id: string, updateCustomer: CreateCustomerDto): Promise<Customer> {
        const customer = await this.findById(id);

        const updatedCustomer = this.customerRepository.merge(
            customer,
            updateCustomer
        );

        return await this.customerRepository.save(updatedCustomer);
    }

    //menghapus data customer berdasarkan id
    async remove(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findById(id);

        await this.customerRepository.softDelete(id);

        return {
            message: `Customer ${id} berhasil dihapus`,
            deletedId: id
        };
    }
}
