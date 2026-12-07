import { Type } from 'class-transformer';
import {
    IsDate,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    Min,
} from 'class-validator';
import { PaymentStatus } from '../../config/enum.js';

export class CreatePaymentDto {
    @IsNotEmpty({ message: 'Order ID harus diisi' })
    @IsUUID(undefined, { message: 'Order ID harus berupa UUID yang valid' })
    readonly orderId: string;

    @IsString({ message: 'Metode pembayaran harus berupa teks' })
    @IsNotEmpty({ message: 'Metode pembayaran harus diisi' })
    @MaxLength(50, { message: 'Metode pembayaran maksimal 50 karakter' })
    readonly paymentMethod: string;

    @IsOptional()
    @IsNumber({}, { message: 'Amount harus berupa angka' })
    @Min(0, { message: 'Amount tidak boleh kurang dari 0' })
    readonly amount?: number;

    @IsOptional()
    @IsEnum(PaymentStatus, { message: 'Status pembayaran tidak valid' })
    readonly status?: PaymentStatus;

    @IsOptional()
    @Type(() => Date)
    @IsDate({ message: 'Tanggal pembayaran harus berupa tanggal yang valid' })
    readonly paidAt?: Date | null;
}
