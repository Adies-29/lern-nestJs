import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/categories.entity.js';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/createCategory.dto.js';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(Category)
        private categoryRepository: Repository<Category>
    ){}

    //mencari semua data kategori
    async findAll(): Promise<Category[]>{
        return await this.categoryRepository.find({
            order:{createdAt:'DESC'}
        })
    }

    //mencari data categori berdasarkan id
    async findOne(id: string): Promise<Category> {
        const category = await this.categoryRepository.findOneBy({id})

        if(!category){
            throw new NotFoundException(`Kategori ${id} tidak ditemukan`)
        }

        return category
    }

    //membuat data kategori baru 
    async create(category: CreateCategoryDto): Promise<Category>{
        const newCategory = this.categoryRepository.create(category);

        return await this.categoryRepository.save(newCategory);
    }

    //mengubah data kategori berdasarkan id
    async update(id: string, updateCategory: CreateCategoryDto): Promise<Category>{
        const category = await this.findOne(id)

        const updatedCategory = this.categoryRepository.merge(category, updateCategory);

        return await this.categoryRepository.save(updatedCategory);
    }

    //menghapus data kategori berdasarkan id
    async remove(id: string): Promise<{message:string, deletedId:string}>{
        await this.findOne(id)

        await this.categoryRepository.softDelete(id)

        return {
            message:`Kategori ${id} berhasil dihapus`,
            deletedId: id
        }
    }
}
