import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { CustomersService } from './customers.service.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';

@Controller('customers')
export class CustomersController {
    constructor(
        private readonly customersService: CustomersService
    ) {}

    //mencari semua data customer
    @Get()
    findAll() {
        return this.customersService.findAll();
    }

    //mencari data customer berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.customersService.findById(id);
    }

    //menambahkan data customer baru
    @Post()
    create(@Body() customer: CreateCustomerDto) {
        return this.customersService.create(customer);
    }

    //mengubah data customer berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updateCustomer: CreateCustomerDto) {
        return this.customersService.update(id, updateCustomer);
    }

    //menghapus data customer berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.customersService.remove(id);
    }
}
