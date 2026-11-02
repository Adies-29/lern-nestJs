import { Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class AuthService {
    //register
    register(registerDto: RegisterDto) : Partial<User>{
        const newUser: Partial<User> = {
            id: '1', 
            nama: registerDto.username,
            email: registerDto.email,
            password: registerDto.password // In a real application, make sure to hash the password
        };
        
        return newUser;
    }

    //login
    login(){

    }

    //forgot password
    forgotPassword(){

    }
    
    //password recovery
    passwrordRecovery(){

    }
}
