import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Book } from "./books.entity.js";
import { Author } from "../../author/entities/author.entity.js";
import type { Relation } from "typeorm";

@Entity({name:'book_authors'})
export class BookAuthor {
  @PrimaryColumn({ name: 'book_id', type: 'uuid' })
  bookId: string;

  @PrimaryColumn({ name: 'author_id', type: 'uuid' })
  authorId: string;

  @ManyToOne(() => Book, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'book_id' })
  book: Relation<Book>;

  @ManyToOne(() => Author, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'author_id' })
  author: Relation<Author>;
}