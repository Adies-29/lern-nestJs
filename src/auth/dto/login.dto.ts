import { IsEmail, IsNotEmpty } from "class-validator";

export class LoginDto{
    @IsNotEmpty({message:"Email tidak boleh kosong"})
    @IsEmail({},{message:"Email harus valid"})
    readonly email: string;

    @IsNotEmpty({message:"Password tidak boleh kosong"})
    readonly password: string;
}