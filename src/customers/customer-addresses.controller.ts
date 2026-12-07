import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { CustomerAddressesService } from './customer-addresses.service.js';
import { CreateCustomerAddressDto } from './dto/create-customer-address.dto.js';

@Controller('customers/:customerId/addresses')
export class CustomerAddressesController {
    constructor(
        private readonly customerAddressesService: CustomerAddressesService
    ) {}

    //mencari semua alamat milik customer
    @Get()
    findAll(@Param('customerId') customerId: string) {
        return this.customerAddressesService.findAll(customerId);
    }

    //mencari detail alamat milik customer berdasarkan id
    @Get(':id')
    findOne(
        @Param('customerId') customerId: string,
        @Param('id') id: string
    ) {
        return this.customerAddressesService.findById(customerId, id);
    }

    //menambahkan alamat baru untuk customer
    @Post()
    create(
        @Param('customerId') customerId: string,
        @Body() address: CreateCustomerAddressDto
    ) {
        return this.customerAddressesService.create(customerId, address);
    }

    //mengubah alamat milik customer berdasarkan id
    @Put(':id')
    update(
        @Param('customerId') customerId: string,
        @Param('id') id: string,
        @Body() updateAddress: CreateCustomerAddressDto
    ) {
        return this.customerAddressesService.update(
            customerId,
            id,
            updateAddress
        );
    }

    //menghapus alamat milik customer berdasarkan id
    @Delete(':id')
    remove(
        @Param('customerId') customerId: string,
        @Param('id') id: string
    ) {
        return this.customerAddressesService.remove(customerId, id);
    }
}
