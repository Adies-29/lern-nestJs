import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateCustomerDto {
    @IsString({ message: 'Nama harus berupa teks' })
    @IsNotEmpty({ message: 'Nama harus diisi' })
    @MaxLength(100, { message: 'Nama maksimal 100 karakter' })
    readonly nama: string;

    @IsEmail({}, { message: 'Email tidak valid' })
    @IsNotEmpty({ message: 'Email harus diisi' })
    @MaxLength(50, { message: 'Email maksimal 50 karakter' })
    readonly email: string;

    @IsString({ message: 'Nomor telepon harus berupa teks' })
    @IsNotEmpty({ message: 'Nomor telepon harus diisi' })
    @MaxLength(20, { message: 'Nomor telepon maksimal 20 karakter' })
    readonly phone: string;

    @IsString({ message: 'Password harus berupa teks' })
    @IsNotEmpty({ message: 'Password harus diisi' })
    @MinLength(6, { message: 'Password minimal 6 karakter' })
    readonly password: string;

    @IsString({ message: 'Alamat harus berupa teks' })
    @IsNotEmpty({ message: 'Alamat harus diisi' })
    @MaxLength(50, { message: 'Alamat maksimal 50 karakter' })
    readonly alamat: string;
}
