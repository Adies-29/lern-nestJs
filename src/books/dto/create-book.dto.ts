import { IsInt, IsNotEmpty, IsString } from "class-validator";

export class CreateBookDto{
    @IsNotEmpty({message:"Title tidak boleh kosong"})
    @IsString({message:"Title Harus data string"})
    readonly title: string;

    @IsNotEmpty({message:"Author tidak boleh kosong"})
    @IsString({message:"Author harus string"})
    readonly author: string;

    @IsNotEmpty({message:"ISBN harus diisi"})
    readonly isbn: string;

    @IsInt({message:"Published Year harus berupa angka"})
    readonly publishedYear: number;
}