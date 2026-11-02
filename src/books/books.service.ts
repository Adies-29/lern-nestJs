import { Injectable, NotFoundException } from '@nestjs/common';
import { Book } from './entities/books.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable() //decorato
export class BooksService {
    constructor(
        @InjectRepository(Book) 
        private readonly bookRepository: Repository<Book>
    ){}

    //mencari semua data buku
    async findAll(): Promise<Book[]>{
        //sql menampilkan data buku: select * from books
        return await this.bookRepository.find({
            order:{createdAt:'DESC'}
        })
    }

    //menyimpan data buku baru
    async create(book: CreateBookDto) : Promise<Book>{
        const newBook = this.bookRepository.create(book);

        //simpan data
        return await this.bookRepository.save(newBook);
    }

    async findById(id: string): Promise<Book>{
        const book = await this.bookRepository.findOneBy({id})

        //jika tidak 
        if(!book){
            //tampilkan error
            throw new NotFoundException(`Buku ${id} tidak ditemukan`)
        }

        return book
    }

    async update(id: string, updateBook:CreateBookDto): Promise<Book>{
        const book = await this.findById(id)

        const updatedBook = this.bookRepository.merge(book, updateBook);

        return await this.bookRepository.save(updatedBook);
    }

    async remove(id: string): Promise<{message:string, deletedId:string}>{
        await this.findById(id)

        await this.bookRepository.softDelete(id)

        return {
            message:`Buku ${id} berhasil dihapus`,
            deletedId: id
        }
    }
     
}
