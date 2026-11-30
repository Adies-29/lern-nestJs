import {
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/categories.entity.js';
import { CreateCategoryDto } from './dto/createCategory.dto.js';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(Category)
        private readonly categoryRepository: Repository<Category>
    ) {}

    //menampilkan semua data kategori
    async findAll(): Promise<Category[]> {
        return await this.categoryRepository.find({
            order: { createdAt: 'DESC' }
        });
    }

    //menampilkan data kategori berdasarkan id
    async findById(id: string): Promise<Category> {
        const category = await this.categoryRepository.findOneBy({ id });

        if (!category) {
            throw new NotFoundException(`Kategori ${id} tidak ditemukan`);
        }

        return category;
    }

    //menyimpan data kategori baru
    async create(category: CreateCategoryDto): Promise<Category> {
        const existingCategory = await this.categoryRepository.findOneBy({
            name: category.name
        });

        if (existingCategory) {
            throw new ConflictException(
                `Kategori ${category.name} sudah ada`
            );
        }

        const newCategory = this.categoryRepository.create(category);

        return await this.categoryRepository.save(newCategory);
    }

    //mengubah data kategori berdasarkan id
    async update(id: string, updateCategory: CreateCategoryDto): Promise<Category> {
        const category = await this.findById(id);

        if (updateCategory.name !== category.name) {
            const existingCategory = await this.categoryRepository.findOneBy({
                name: updateCategory.name
            });

            if (existingCategory) {
                throw new ConflictException(
                    `Kategori ${updateCategory.name} sudah ada`
                );
            }
        }

        const updatedCategory = this.categoryRepository.merge(
            category,
            updateCategory
        );

        return await this.categoryRepository.save(updatedCategory);
    }

    //menghapus data kategori berdasarkan id
    async remove(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findById(id);

        await this.categoryRepository.delete(id);

        return {
            message: `Kategori ${id} berhasil dihapus`,
            deletedId: id
        };
    }
}
