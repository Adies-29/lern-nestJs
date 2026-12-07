import { Type } from 'class-transformer';
import {
    IsDate,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
} from 'class-validator';
import { ShipmentStatus } from '../../config/enum.js';

export class CreateShipmentDto {
    @IsNotEmpty({ message: 'Order ID harus diisi' })
    @IsUUID(undefined, { message: 'Order ID harus berupa UUID yang valid' })
    readonly orderId: string;

    @IsString({ message: 'Kurir harus berupa teks' })
    @IsNotEmpty({ message: 'Kurir harus diisi' })
    @MaxLength(100, { message: 'Kurir maksimal 100 karakter' })
    readonly courier: string;

    @IsOptional()
    @IsString({ message: 'Nomor resi harus berupa teks' })
    @MaxLength(100, { message: 'Nomor resi maksimal 100 karakter' })
    readonly trackingNumber?: string | null;

    @IsOptional()
    @IsEnum(ShipmentStatus, { message: 'Status pengiriman tidak valid' })
    readonly status?: ShipmentStatus;

    @IsOptional()
    @Type(() => Date)
    @IsDate({ message: 'Tanggal kirim harus berupa tanggal yang valid' })
    readonly shippedAt?: Date | null;

    @IsOptional()
    @Type(() => Date)
    @IsDate({ message: 'Tanggal diterima harus berupa tanggal yang valid' })
    readonly deliveredAt?: Date | null;
}
