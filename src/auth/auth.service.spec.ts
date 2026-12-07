import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  const userRepository = {
    findOne: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((data: unknown) => data),
    save: vi.fn(),
  };

  const registerDto = {
    name: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '081234567890',
    alamat: 'Jl. Merdeka No. 1, Tegal',
    password: 'password123',
    confirmPassword: 'password123',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepository,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('registers a new user with hashed password and omits password in response', async () => {
    userRepository.findOneBy.mockResolvedValue(null);
    userRepository.save.mockImplementation(async (user: Partial<User>) => ({
      ...user,
      id: 'user-id',
      role: 'user',
      isActive: true,
    }));

    const result = await service.register(registerDto);

    expect(result.message).toBe('Registrasi berhasil');
    expect(result.user.id).toBe('user-id');
    expect(result.user.email).toBe(registerDto.email);
    expect('password' in result.user).toBe(false);

    const savedArg = userRepository.save.mock.calls[0][0] as User;
    expect(savedArg.password).not.toBe(registerDto.password);
    expect(savedArg.password).toContain(':');
  });

  it('rejects register when password and confirmPassword do not match', async () => {
    await expect(
      service.register({
        ...registerDto,
        confirmPassword: 'different-password',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(userRepository.save).not.toHaveBeenCalled();
  });

  it('rejects register when email already exists', async () => {
    userRepository.findOneBy.mockResolvedValue({
      id: 'user-id',
      email: registerDto.email,
    });

    await expect(service.register(registerDto)).rejects.toThrow(
      ConflictException,
    );
  });

  it('logs in a registered user and returns accessToken', async () => {
    let storedUser: User | null = null;
    userRepository.findOneBy.mockImplementation(async () => storedUser);
    userRepository.findOne.mockImplementation(async () => storedUser);
    userRepository.save.mockImplementation(async (user: Partial<User>) => {
      storedUser = {
        ...user,
        id: 'user-id',
        isActive: true,
        userRoles: [
          {
            id: 'user-role-id',
            userId: 'user-id',
            roleId: 'role-id',
            role: { id: 'role-id', name: 'admin', isActive: true },
          },
        ],
      } as User;
      return storedUser;
    });

    await service.register(registerDto);

    const loginResult = await service.login({
      email: registerDto.email,
      password: registerDto.password,
    });

    expect(loginResult.message).toBe('User berhasil login');
    expect(loginResult.accessToken.split('.')).toHaveLength(3);
    expect(loginResult.user.email).toBe(registerDto.email);
    expect('password' in loginResult.user).toBe(false);
    const tokenPayload = JSON.parse(
      Buffer.from(loginResult.accessToken.split('.')[1], 'base64url').toString(),
    ) as { roles: string[] };
    expect(tokenPayload.roles).toEqual(['admin']);
  });

  it('rejects login with wrong password', async () => {
    let storedUser: User | null = null;
    userRepository.findOneBy.mockImplementation(async () => storedUser);
    userRepository.findOne.mockImplementation(async () => storedUser);
    userRepository.save.mockImplementation(async (user: Partial<User>) => {
      storedUser = {
        ...user,
        id: 'user-id',
        isActive: true,
      } as User;
      return storedUser;
    });

    await service.register(registerDto);

    await expect(
      service.login({
        email: registerDto.email,
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('supports forgotPassword, passwordRecovery, and verifyPassword flow', async () => {
    let storedUser: User | null = null;
    userRepository.findOneBy.mockImplementation(async () => storedUser);
    userRepository.findOne.mockImplementation(async () => storedUser);
    userRepository.save.mockImplementation(async (user: Partial<User>) => {
      storedUser = {
        ...user,
        id: 'user-id',
        isActive: true,
      } as User;
      return storedUser;
    });

    await service.register(registerDto);

    const verifyOld = await service.verifyPassword({
      email: registerDto.email,
      password: registerDto.password,
    });
    expect(verifyOld).toEqual({ message: 'Password sesuai', isValid: true });

    const verifyWrong = await service.verifyPassword({
      email: registerDto.email,
      password: 'salah',
    });
    expect(verifyWrong).toEqual({
      message: 'Password tidak sesuai',
      isValid: false,
    });

    const forgot = await service.forgotPassword({ email: registerDto.email });
    expect(forgot.resetToken).toBeTruthy();
    expect(forgot.expiresAt).toBeInstanceOf(Date);

    const recovery = await service.passwordRecovery({
      email: registerDto.email,
      resetToken: forgot.resetToken,
      newPassword: 'newpassword123',
      confirmPassword: 'newpassword123',
    });
    expect(recovery).toEqual({ message: 'Password berhasil diubah' });

    const verifyNew = await service.verifyPassword({
      email: registerDto.email,
      password: 'newpassword123',
    });
    expect(verifyNew).toEqual({ message: 'Password sesuai', isValid: true });

    // token tidak bisa dipakai ulang
    await expect(
      service.passwordRecovery({
        email: registerDto.email,
        resetToken: forgot.resetToken,
        newPassword: 'anotherpassword',
        confirmPassword: 'anotherpassword',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException on forgotPassword when email does not exist', async () => {
    userRepository.findOneBy.mockResolvedValue(null);

    await expect(
      service.forgotPassword({ email: 'missing@example.com' }),
    ).rejects.toThrow(NotFoundException);
  });
});
