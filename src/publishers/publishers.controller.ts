import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { PublishersService } from './publishers.service.js';
import { CreatePublisherDto } from './dto/createPublisher.dto.js';

@Controller('publishers')
export class PublishersController {
    constructor(
        private readonly publishersService: PublishersService
    ) {}

    //mencari semua data publisher
    @Get()
    findAll() {
        return this.publishersService.findAll();
    }

    //mencari data publisher berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.publishersService.findById(id);
    }

    //menambahkan data publisher baru
    @Post()
    create(@Body() publisher: CreatePublisherDto) {
        return this.publishersService.create(publisher);
    }

    //mengubah data publisher berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updatePublisher: CreatePublisherDto) {
        return this.publishersService.update(id, updatePublisher);
    }

    //menghapus data publisher berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.publishersService.remove(id);
    }
}
