import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Author } from './entities/author.entity.js';
import { Repository } from 'typeorm';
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
            order: {createdAt: 'DESC'}
        });
    }

    //menampilkan data author berdasarkan id
    async findOne(id: string): Promise<Author> {
        //cari dulu author berdasarkan id
        const author = await this.authorRepository.findOneBy({id})

        //jika tidak ditemukan, maka lempar error
        if(!author){
            throw new Error(`Author with id ${id} not found`);
        }

        return author;
    }

    //menambahkan data author 
    async create(author: CreateAuthorDto): Promise<Author> {
        const newAuthor = this.authorRepository.create(author);

        return await this.authorRepository.save(newAuthor);
    }

    //mengubah data author
    async update(id: string, author: CreateAuthorDto): Promise<Author> {
        //cari dulu author berdasarkan id
        const existingAuthor = await this.authorRepository.findOneBy({id})

        //jika tidak ditemukan, maka lempar error
        if(!existingAuthor){
            throw new Error(`Author with id ${id} not found`);
        }

        //update data author
        const updatedAuthor = Object.assign(existingAuthor, author);

        return await this.authorRepository.save(updatedAuthor);
    }
    

    //menghapus data author
    async remove(id: string): Promise<{message: string, id: string}> {
        //cari dulu author berdasarkan id
        const existingAuthor = await this.authorRepository.findOneBy({id})

        //jika tidak ditemukan, maka lempar error
        if(!existingAuthor){
            throw new Error(`Author with id ${id} not found`);
        }

        await this.authorRepository.softRemove(existingAuthor);

        return {message: `Author with id ${id} has been deleted`, id};
    }
}
