import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/createCategory.dto.js';

@Controller('categories')
export class CategoriesController {
    constructor(
        private readonly categoriesService: CategoriesService
    ) {}

    //mencari semua data kategori
    @Get()
    findAll() {
        return this.categoriesService.findAll();
    }

    //mencari data kategori berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.categoriesService.findById(id);
    }

    //menambahkan data kategori baru
    @Post()
    create(@Body() category: CreateCategoryDto) {
        return this.categoriesService.create(category);
    }

    //mengubah data kategori berdasarkan id
    @Put(':id')
    update(@Param('id') id: string, @Body() updateCategory: CreateCategoryDto) {
        return this.categoriesService.update(id, updateCategory);
    }

    //menghapus data kategori berdasarkan id
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.categoriesService.remove(id);
    }
}
