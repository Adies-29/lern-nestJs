import { IsNotEmpty, MaxLength } from "class-validator";

export class CreateCategoryDto {
    @IsNotEmpty({message: 'Nama Category Harus diisi'})
    readonly name: string;
}