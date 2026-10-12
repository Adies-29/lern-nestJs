import { Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { User } from './entities/users-entity.js';

@Injectable()
export class AuthService {
    //register
    register(registerDto: RegisterDto) : User{
        const newUser: User = {
            id: 1, 
            username: registerDto.username,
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
