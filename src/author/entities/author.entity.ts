import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Book } from "../../books/entities/books.entity.js";

@Entity({name:'authors'})

export class Author{
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({type:'varchar', length: 65})
    nama_pengarang: string;

    @Column({type:'varchar', length: 65})
    foto: string;

    @Column({type:'varchar'})
    alamat: string;

    @OneToMany(() => Book, (item) => item.id, {
        cascade:true
    })
    books: Book[];

    @CreateDateColumn({name:'created_at'})
    createdAt: Date;

    @UpdateDateColumn({name:'updated_at'})
    updatedAt: Date;

    @DeleteDateColumn({name:'deleted_at', nullable:true})
    deletedAt: Date;
}