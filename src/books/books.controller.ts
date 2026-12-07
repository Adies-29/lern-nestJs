import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';

@Controller('books')
export class BooksController {
    constructor(
        private readonly booksService: BooksService
    ) {}

    //mencari semua data buku
    @Get()
    findAll() {
        return this.booksService.findAll();
    }

    //mencari data buku berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.booksService.findById(id);
    }

    //menambahkan data buku baru
    @Post()
    create(@Body() book: CreateBookDto) {
        return this.booksService.create(book);
    }

    //mengubah data buku berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updateBook: CreateBookDto) {
        return this.booksService.update(id, updateBook);
    }

    //menghapus data buku berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.booksService.remove(id);
    }
}
