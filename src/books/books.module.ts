import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './entities/books.entity.js';
import { BookAuthor } from './entities/book-author.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Book, BookAuthor])],
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService, TypeOrmModule],
})
export class BooksModule {}
