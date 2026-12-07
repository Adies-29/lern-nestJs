import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Publisher } from './entities/publishers.entity.js';
import { CreatePublisherDto } from './dto/createPublisher.dto.js';

@Injectable()
export class PublishersService {
    constructor(
        @InjectRepository(Publisher)
        private readonly publisherRepository: Repository<Publisher>
    ) {}

    //menampilkan semua data publisher
    async findAll(): Promise<Publisher[]> {
        return await this.publisherRepository.find({
            order: { createdAt: 'DESC' }
        });
    }

    //menampilkan data publisher berdasarkan id
    async findById(id: string): Promise<Publisher> {
        const publisher = await this.publisherRepository.findOneBy({ id });

        if (!publisher) {
            throw new NotFoundException(`Publisher ${id} tidak ditemukan`);
        }

        return publisher;
    }

    //menyimpan data publisher baru
    async create(publisher: CreatePublisherDto): Promise<Publisher> {
        const newPublisher = this.publisherRepository.create(publisher);

        return await this.publisherRepository.save(newPublisher);
    }

    //mengubah data publisher berdasarkan id
    async update(id: string, updatePublisher: CreatePublisherDto): Promise<Publisher> {
        const publisher = await this.findById(id);

        const updatedPublisher = this.publisherRepository.merge(publisher, updatePublisher);

        return await this.publisherRepository.save(updatedPublisher);
    }

    //menghapus data publisher berdasarkan id
    async remove(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findById(id);

        await this.publisherRepository.delete(id);

        return {
            message: `Publisher ${id} berhasil dihapus`,
            deletedId: id
        };
    }
}
