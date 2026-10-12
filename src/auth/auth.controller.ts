import { Body, Controller, Patch, Post } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

// - /auth/register : POST
// - /auth/login : POST
// - /auth/forgot-password : POST
// - /auth/password-recovery : PATCH

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    
    @Post('register')
    register(@Body() registerDto: RegisterDto){
        return this.authService.register(registerDto);
    }

    @Post('login')
    login(@Body() loginDto: LoginDto){
        console.log(loginDto);
        return "User berhasil login";
    }

    @Post('forgot-password')
    forgotPassword(){
        return "Link reset password berhasil dikirim ke email";
    }

    @Patch('password-recovery')
    passwordRecovery(){
        return "Password berhasil diubah";
    }
}
