import { Type } from 'class-transformer';
import {
    ArrayMinSize,
    IsArray,
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';
import { OrderStatus } from '../../config/enum.js';

export class CreateOrderItemDto {
    @IsNotEmpty({ message: 'Book ID harus diisi' })
    @IsUUID(undefined, { message: 'Book ID harus berupa UUID yang valid' })
    readonly bookId: string;

    @IsNotEmpty({ message: 'Quantity harus diisi' })
    @IsInt({ message: 'Quantity harus berupa angka' })
    @Min(1, { message: 'Quantity minimal 1' })
    readonly quantity: number;

    @IsOptional()
    @IsNumber({}, { message: 'Price harus berupa angka' })
    @Min(0, { message: 'Price tidak boleh kurang dari 0' })
    readonly price?: number;
}

export class CreateOrderDto {
    @IsNotEmpty({ message: 'Customer ID harus diisi' })
    @IsUUID(undefined, { message: 'Customer ID harus berupa UUID yang valid' })
    readonly customerId: string;

    @IsString({ message: 'Order Number harus berupa teks' })
    @IsNotEmpty({ message: 'Order Number harus diisi' })
    @MaxLength(50, { message: 'Order Number maksimal 50 karakter' })
    readonly orderNumber: string;

    @IsOptional()
    @IsEnum(OrderStatus, { message: 'Status order tidak valid' })
    readonly status?: OrderStatus;

    @IsString({ message: 'Nama penerima harus berupa teks' })
    @IsNotEmpty({ message: 'Nama penerima harus diisi' })
    @MaxLength(150, { message: 'Nama penerima maksimal 150 karakter' })
    readonly shippingRecipientName: string;

    @IsString({ message: 'Nomor telepon penerima harus berupa teks' })
    @IsNotEmpty({ message: 'Nomor telepon penerima harus diisi' })
    @MaxLength(20, { message: 'Nomor telepon penerima maksimal 20 karakter' })
    readonly shippingPhone: string;

    @IsString({ message: 'Alamat pengiriman harus berupa teks' })
    @IsNotEmpty({ message: 'Alamat pengiriman harus diisi' })
    readonly shippingAddress: string;

    @IsString({ message: 'Kota pengiriman harus berupa teks' })
    @IsNotEmpty({ message: 'Kota pengiriman harus diisi' })
    @MaxLength(100, { message: 'Kota pengiriman maksimal 100 karakter' })
    readonly shippingCity: string;

    @IsString({ message: 'Kode pos harus berupa teks' })
    @IsNotEmpty({ message: 'Kode pos harus diisi' })
    @MaxLength(10, { message: 'Kode pos maksimal 10 karakter' })
    readonly shippingPostalCode: string;

    @IsArray({ message: 'Items harus berupa array' })
    @ArrayMinSize(1, { message: 'Minimal harus memiliki 1 item pesanan' })
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    readonly items: CreateOrderItemDto[];
}
