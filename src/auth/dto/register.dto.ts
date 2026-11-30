import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class RegisterDto {
    @IsString({ message: 'Nama harus berupa teks' })
    @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
    @MaxLength(65, { message: 'Nama maksimal 65 karakter' })
    readonly nama: string;

    @IsEmail({}, { message: 'Email harus valid' })
    @IsNotEmpty({ message: 'Email tidak boleh kosong' })
    @MaxLength(65, { message: 'Email maksimal 65 karakter' })
    readonly email: string;

    @IsString({ message: 'Nomor telepon harus berupa teks' })
    @IsNotEmpty({ message: 'Nomor telepon tidak boleh kosong' })
    @MaxLength(65, { message: 'Nomor telepon maksimal 65 karakter' })
    readonly phone: string;

    @IsString({ message: 'Alamat harus berupa teks' })
    @IsNotEmpty({ message: 'Alamat tidak boleh kosong' })
    readonly alamat: string;

    @IsOptional()
    @IsString({ message: 'Foto harus berupa teks' })
    @MaxLength(65, { message: 'Foto maksimal 65 karakter' })
    readonly foto?: string;

    @IsString({ message: 'Password harus berupa teks' })
    @IsNotEmpty({ message: 'Password tidak boleh kosong' })
    @MinLength(6, { message: 'Password minimal 6 karakter' })
    readonly password: string;

    @IsString({ message: 'Konfirmasi password harus berupa teks' })
    @IsNotEmpty({ message: 'Konfirmasi password tidak boleh kosong' })
    @MinLength(6, { message: 'Konfirmasi password minimal 6 karakter' })
    readonly confirmPassword: string;
}
