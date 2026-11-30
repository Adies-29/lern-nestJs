import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { Author } from '../author/entities/author.entity.js';
import { Category } from '../categories/entities/categories.entity.js';
import { Publisher } from '../publishers/entities/publishers.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { BookAuthor } from './entities/book-author.entity.js';
import { Book } from './entities/books.entity.js';

@Injectable()
export class BooksService {
    constructor(
        @InjectRepository(Book)
        private readonly bookRepository: Repository<Book>,
        private readonly dataSource: DataSource
    ) {}

    //menampilkan semua data buku beserta relasinya
    async findAll(): Promise<Book[]> {
        return await this.bookRepository.find({
            relations: {
                category: true,
                publisher: true,
                bookAuthors: {
                    author: true,
                },
            },
            order: { createdAt: 'DESC' },
        });
    }

    //menampilkan data buku berdasarkan id
    async findById(id: string): Promise<Book> {
        const book = await this.bookRepository.findOne({
            where: { id },
            relations: {
                category: true,
                publisher: true,
                bookAuthors: {
                    author: true,
                },
            },
        });

        if (!book) {
            throw new NotFoundException(`Buku ${id} tidak ditemukan`);
        }

        return book;
    }

    //menyimpan data buku baru beserta relasi ke tabel book_authors
    async create(book: CreateBookDto): Promise<Book> {
        return await this.dataSource.transaction(async (manager) => {
            const { authorIds, ...bookData } = book;
            const uniqueAuthorIds = [...new Set(authorIds)];

            await this.validateRelations(
                manager,
                bookData.categoryId,
                bookData.publisherId,
                uniqueAuthorIds
            );

            const newBook = manager.create(Book, bookData);
            const savedBook = await manager.save(Book, newBook);

            //simpan relasi buku dan pengarang ke tabel book_authors
            const bookAuthors = uniqueAuthorIds.map((authorId) =>
                manager.create(BookAuthor, {
                    bookId: savedBook.id,
                    authorId,
                })
            );
            await manager.save(BookAuthor, bookAuthors);

            return await this.findByIdWithManager(manager, savedBook.id);
        });
    }

    //mengubah data buku berdasarkan id beserta relasi book_authors
    async update(id: string, updateBook: CreateBookDto): Promise<Book> {
        return await this.dataSource.transaction(async (manager) => {
            const book = await manager.findOneBy(Book, { id });

            if (!book) {
                throw new NotFoundException(`Buku ${id} tidak ditemukan`);
            }

            const { authorIds, ...bookData } = updateBook;
            const uniqueAuthorIds = [...new Set(authorIds)];

            await this.validateRelations(
                manager,
                bookData.categoryId,
                bookData.publisherId,
                uniqueAuthorIds
            );

            const updatedBook = manager.merge(Book, book, bookData);
            await manager.save(Book, updatedBook);

            //perbarui relasi di tabel book_authors (hapus yang lama, simpan yang baru)
            await manager.delete(BookAuthor, { bookId: id });

            const bookAuthors = uniqueAuthorIds.map((authorId) =>
                manager.create(BookAuthor, {
                    bookId: id,
                    authorId,
                })
            );
            await manager.save(BookAuthor, bookAuthors);

            return await this.findByIdWithManager(manager, id);
        });
    }

    //menghapus data buku berdasarkan id
    async remove(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findById(id);

        await this.bookRepository.softDelete(id);

        return {
            message: `Buku ${id} berhasil dihapus`,
            deletedId: id,
        };
    }

    //validasi apakah category, publisher, dan author tersedia di database
    private async validateRelations(
        manager: EntityManager,
        categoryId: string,
        publisherId: string | null | undefined,
        authorIds: string[]
    ): Promise<void> {
        const category = await manager.findOneBy(Category, { id: categoryId });
        if (!category) {
            throw new NotFoundException(`Kategori ${categoryId} tidak ditemukan`);
        }

        if (publisherId) {
            const publisher = await manager.findOneBy(Publisher, {
                id: publisherId,
            });
            if (!publisher) {
                throw new NotFoundException(
                    `Publisher ${publisherId} tidak ditemukan`
                );
            }
        }

        const authors = await manager.findBy(Author, { id: In(authorIds) });
        if (authors.length !== authorIds.length) {
            const foundIds = new Set(authors.map((author) => author.id));
            const missingIds = authorIds.filter(
                (authorId) => !foundIds.has(authorId)
            );
            throw new NotFoundException(
                `Author ${missingIds.join(', ')} tidak ditemukan`
            );
        }
    }

    //mengambil data buku lengkap dengan relasinya di dalam transaksi
    private async findByIdWithManager(
        manager: EntityManager,
        id: string
    ): Promise<Book> {
        const book = await manager.findOne(Book, {
            where: { id },
            relations: {
                category: true,
                publisher: true,
                bookAuthors: {
                    author: true,
                },
            },
        });

        if (!book) {
            throw new NotFoundException(`Buku ${id} tidak ditemukan`);
        }

        return book;
    }
}
