import { IsNotEmpty, MaxLength } from 'class-validator';

export class CreatePublisherDto {
    @IsNotEmpty({ message: 'Nama Publisher Harus diisi' })
    @MaxLength(150, { message: 'Nama Publisher maksimal 150 karakter' })
    readonly name: string;
}
