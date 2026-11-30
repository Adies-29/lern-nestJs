import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ShipmentsService } from './shipments.service.js';
import { CreateShipmentDto } from './dto/create-shipment.dto.js';

@Controller('shipments')
export class ShipmentsController {
    constructor(
        private readonly shipmentsService: ShipmentsService
    ) {}

    //mencari semua data pengiriman
    @Get()
    findAll() {
        return this.shipmentsService.findAll();
    }

    //mencari data pengiriman berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.shipmentsService.findById(id);
    }

    //menambahkan data pengiriman baru
    @Post()
    create(@Body() shipment: CreateShipmentDto) {
        return this.shipmentsService.create(shipment);
    }

    //mengubah data pengiriman berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updateShipment: CreateShipmentDto) {
        return this.shipmentsService.update(id, updateShipment);
    }

    //menghapus data pengiriman berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.shipmentsService.remove(id);
    }
}
