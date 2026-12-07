import { IsNotEmpty, MaxLength } from 'class-validator';

export class CreateAuthorDto {
    @IsNotEmpty({ message: 'Nama Pengarang Harus diisi' })
    @MaxLength(65, { message: 'Nama Pengarang maksimal 65 karakter' })
    readonly nama_pengarang: string;

    @IsNotEmpty({ message: 'Foto Harus diisi' })
    @MaxLength(65, { message: 'Foto maksimal 65 karakter' })
    readonly foto: string;

    @IsNotEmpty({ message: 'Alamat Harus diisi' })
    readonly alamat: string;
}
