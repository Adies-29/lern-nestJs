import { IsNotEmpty } from "class-validator";

export class CreateCategoryDto {
    @IsNotEmpty({message:"Nama Kategori tidak boleh kosong"})
    readonly name: string;
}