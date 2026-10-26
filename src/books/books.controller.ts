import { Body, Controller, Get, Param, Post, Put, Delete } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';

@Controller('books')
export class BooksController {
    constructor(private readonly booksService: BooksService) {}

    //menampilkan semua data buku
    @Get()
    getBooks(){
        return this.booksService.findAll();
    }

    //menambahkan data buku baru
    @Post()
    createBook(@Body() createBookDto: CreateBookDto){
        return this.booksService.create(createBookDto);
    }

    //menampilkan data buku berdasarkan id
    @Get(':id')
    getBookById(@Param('id') id: string){
        return this.booksService.findById(id)
    }

    @Put(':id')
    updateBook(@Param('id') id: string, @Body() dto:CreateBookDto){
        return this.booksService.update(id, dto)
    }

    @Delete(':id')
    delete(@Param('id') id:string){
        return this.booksService.remove(id)
    }
}
