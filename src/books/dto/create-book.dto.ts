import {
    ArrayMinSize,
    IsArray,
    IsBoolean,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsUUID,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateBookDto {
    @IsNotEmpty({ message: 'Title harus diisi' })
    @MaxLength(100, { message: 'Title maksimal 100 karakter' })
    readonly title: string;

    @IsNotEmpty({ message: 'ISBN harus diisi' })
    @MaxLength(50, { message: 'ISBN maksimal 50 karakter' })
    readonly isbn: string;

    @IsNotEmpty({ message: 'Published Year harus diisi' })
    @IsInt({ message: 'Published Year harus berupa angka' })
    readonly publishedYear: number;

    @IsOptional()
    @IsBoolean({ message: 'isAvailable harus berupa boolean' })
    readonly isAvailable?: boolean;

    @IsNotEmpty({ message: 'Stock harus diisi' })
    @IsInt({ message: 'Stock harus berupa angka' })
    @Min(0, { message: 'Stock tidak boleh kurang dari 0' })
    readonly stock: number;

    @IsNotEmpty({ message: 'Price harus diisi' })
    @IsNumber({}, { message: 'Price harus berupa angka' })
    @Min(0, { message: 'Price tidak boleh kurang dari 0' })
    readonly price: number;

    @IsNotEmpty({ message: 'Category harus diisi' })
    @IsUUID(undefined, { message: 'Category ID harus berupa UUID yang valid' })
    readonly categoryId: string;

    @IsOptional()
    @IsUUID(undefined, { message: 'Publisher ID harus berupa UUID yang valid' })
    readonly publisherId?: string | null;

    @IsArray({ message: 'Author harus berupa array' })
    @ArrayMinSize(1, { message: 'Minimal harus memiliki 1 author' })
    @IsUUID(undefined, {
        each: true,
        message: 'Setiap Author ID harus berupa UUID yang valid',
    })
    readonly authorIds: string[];
}
