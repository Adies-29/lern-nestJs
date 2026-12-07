import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCustomerAddressDto } from './dto/create-customer-address.dto.js';
import { CustomerAddress } from './entities/customer-address.entity.js';
import { Customer } from './entities/customer.entity.js';

@Injectable()
export class CustomerAddressesService {
    constructor(
        @InjectRepository(CustomerAddress)
        private readonly customerAddressRepository: Repository<CustomerAddress>,
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>
    ) {}

    //menampilkan semua alamat milik customer tertentu
    async findAll(customerId: string): Promise<CustomerAddress[]> {
        await this.ensureCustomerExists(customerId);

        return await this.customerAddressRepository.find({
            where: { customerId },
            order: { createdAt: 'DESC' }
        });
    }

    //menampilkan detail alamat berdasarkan id dan customerId
    async findById(customerId: string, id: string): Promise<CustomerAddress> {
        await this.ensureCustomerExists(customerId);

        const address = await this.customerAddressRepository.findOneBy({
            id,
            customerId
        });

        if (!address) {
            throw new NotFoundException(
                `Alamat ${id} tidak ditemukan untuk customer ${customerId}`
            );
        }

        return address;
    }

    //menambahkan alamat baru untuk customer tertentu
    async create(
        customerId: string,
        address: CreateCustomerAddressDto
    ): Promise<CustomerAddress> {
        await this.ensureCustomerExists(customerId);

        const newAddress = this.customerAddressRepository.create({
            customerId,
            recipientName: address.recipientName,
            phone: address.phone,
            address: address.address,
            city: address.city,
            postalCode: address.postalCode
        });

        return await this.customerAddressRepository.save(newAddress);
    }

    //mengubah alamat milik customer tertentu
    async update(
        customerId: string,
        id: string,
        updateAddress: CreateCustomerAddressDto
    ): Promise<CustomerAddress> {
        const address = await this.findById(customerId, id);

        const updatedAddress = this.customerAddressRepository.merge(
            address,
            updateAddress
        );

        return await this.customerAddressRepository.save(updatedAddress);
    }

    //menghapus alamat milik customer tertentu
    async remove(
        customerId: string,
        id: string
    ): Promise<{ message: string; deletedId: string }> {
        await this.findById(customerId, id);

        await this.customerAddressRepository.delete(id);

        return {
            message: `Alamat ${id} berhasil dihapus`,
            deletedId: id
        };
    }

    //memastikan customer tersedia di database
    private async ensureCustomerExists(customerId: string): Promise<void> {
        const customer = await this.customerRepository.findOneBy({
            id: customerId
        });

        if (!customer) {
            throw new NotFoundException(
                `Customer ${customerId} tidak ditemukan`
            );
        }
    }
}
