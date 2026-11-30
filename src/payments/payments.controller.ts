import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';

@Controller('payments')
export class PaymentsController {
    constructor(
        private readonly paymentsService: PaymentsService
    ) {}

    //mencari semua data pembayaran
    @Get()
    findAll() {
        return this.paymentsService.findAll();
    }

    //mencari data pembayaran berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.paymentsService.findById(id);
    }

    //menambahkan data pembayaran baru
    @Post()
    create(@Body() payment: CreatePaymentDto) {
        return this.paymentsService.create(payment);
    }

    //mengubah data pembayaran berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updatePayment: CreatePaymentDto) {
        return this.paymentsService.update(id, updatePayment);
    }

    //menghapus data pembayaran berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.paymentsService.remove(id);
    }
}
