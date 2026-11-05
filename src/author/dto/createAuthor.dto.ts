import { IsNotEmpty } from "class-validator";

export class CreateAuthorDto{
    //validasi
    @IsNotEmpty({message:"Name is required"})
    readonly nama_pengarang: string;

    @IsNotEmpty({message:"Foto is required"})
    readonly foto: string;

    @IsNotEmpty({message:"Alamat is required"})
    readonly alamat: string;
}