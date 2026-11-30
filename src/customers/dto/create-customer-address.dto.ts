import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCustomerAddressDto {
    @IsString({ message: 'Nama penerima harus berupa teks' })
    @IsNotEmpty({ message: 'Nama penerima harus diisi' })
    @MaxLength(150, { message: 'Nama penerima maksimal 150 karakter' })
    readonly recipientName: string;

    @IsString({ message: 'Nomor telepon penerima harus berupa teks' })
    @IsNotEmpty({ message: 'Nomor telepon penerima harus diisi' })
    @MaxLength(20, { message: 'Nomor telepon penerima maksimal 20 karakter' })
    readonly phone: string;

    @IsString({ message: 'Alamat harus berupa teks' })
    @IsNotEmpty({ message: 'Alamat harus diisi' })
    readonly address: string;

    @IsString({ message: 'Kota harus berupa teks' })
    @IsNotEmpty({ message: 'Kota harus diisi' })
    @MaxLength(100, { message: 'Kota maksimal 100 karakter' })
    readonly city: string;

    @IsString({ message: 'Kode pos harus berupa teks' })
    @IsNotEmpty({ message: 'Kode pos harus diisi' })
    @MaxLength(10, { message: 'Kode pos maksimal 10 karakter' })
    readonly postalCode: string;
}
