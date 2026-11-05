import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { AuthorService } from './author.service.js';
import { CreateAuthorDto } from './dto/createAuthor.dto.js';

@Controller('author')
export class AuthorController {
    constructor(
        private readonly authorService: AuthorService
    ){}

    //menampilkan data author
    @Get()
    getAllAuthors() {
        return this.authorService.findAll();
    }

    //menampilkan data author berdasarkan id
    @Get(':id')
    getAuthorById(@Param('id') id: string) {
        return this.authorService.findOne(id);
    }

    //menambahkan data author
    @Post()
    createAuthor(@Body() author: CreateAuthorDto){
        return this.authorService.create(author);
    }

    //mengubah data author
    @Put(':id')
    updateAuthor(@Param('id') id: string, @Body() author: CreateAuthorDto){
        return this.authorService.update(id, author);
    }

    //menghapus data author
    @Delete(':id')
    removeAuthor(@Param('id') id: string){
        return this.authorService.remove(id);
    }
}
