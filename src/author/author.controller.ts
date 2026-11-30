import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { AuthorService } from './author.service.js';
import { CreateAuthorDto } from './dto/createAuthor.dto.js';

@Controller('author')
export class AuthorController {
    constructor(
        private readonly authorService: AuthorService
    ) {}

    //mencari semua data author
    @Get()
    findAll() {
        return this.authorService.findAll();
    }

    //mencari data author berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.authorService.findById(id);
    }

    //menambahkan data author baru
    @Post()
    create(@Body() author: CreateAuthorDto) {
        return this.authorService.create(author);
    }

    //mengubah data author berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updateAuthor: CreateAuthorDto) {
        return this.authorService.update(id, updateAuthor);
    }

    //menghapus data author berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.authorService.remove(id);
    }
}
