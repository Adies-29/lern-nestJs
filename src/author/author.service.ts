import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Author } from './entities/author.entity.js';
import { CreateAuthorDto } from './dto/createAuthor.dto.js';

@Injectable()
export class AuthorService {
    constructor(
        @InjectRepository(Author)
        private readonly authorRepository: Repository<Author>
    ) {}

    //menampilkan semua data author
    async findAll(): Promise<Author[]> {
        return await this.authorRepository.find({
            order: { createdAt: 'DESC' }
        });
    }

    //menampilkan data author berdasarkan id
    async findById(id: string): Promise<Author> {
        const author = await this.authorRepository.findOneBy({ id });

        if (!author) {
            throw new NotFoundException(`Author ${id} tidak ditemukan`);
        }

        return author;
    }

    //menyimpan data author baru
    async create(author: CreateAuthorDto): Promise<Author> {
        const newAuthor = this.authorRepository.create(author);

        return await this.authorRepository.save(newAuthor);
    }

    //mengubah data author berdasarkan id
    async update(id: string, updateAuthor: CreateAuthorDto): Promise<Author> {
        const author = await this.findById(id);

        const updatedAuthor = this.authorRepository.merge(author, updateAuthor);

        return await this.authorRepository.save(updatedAuthor);
    }

    //menghapus data author berdasarkan id
    async remove(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findById(id);

        await this.authorRepository.softDelete(id);

        return {
            message: `Author ${id} berhasil dihapus`,
            deletedId: id
        };
    }
}
