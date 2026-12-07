import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';

@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService
    ) {}

    //mencari semua data order
    @Get()
    findAll() {
        return this.ordersService.findAll();
    }

    //mencari data order berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ordersService.findById(id);
    }

    //menambahkan data order baru beserta order detail dan pengurangan stok buku
    @Post()
    create(@Body() order: CreateOrderDto) {
        return this.ordersService.create(order);
    }

    //mengubah data order berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updateOrder: CreateOrderDto) {
        return this.ordersService.update(id, updateOrder);
    }

    //menghapus data order berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.ordersService.remove(id);
    }
}
