import { IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCategoryDto {
    @IsNotEmpty({ message: 'Nama Category Harus diisi' })
    @MaxLength(100, { message: 'Nama Category maksimal 100 karakter' })
    readonly name: string;
}
