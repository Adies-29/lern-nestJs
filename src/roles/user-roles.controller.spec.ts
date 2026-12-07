import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { RolesService } from './roles.service.js';
import { UserRolesController } from './user-roles.controller.js';

describe('UserRolesController', () => {
  let app: INestApplication;
  const rolesService = {
    assignRoleToUser: vi.fn(),
    removeRoleFromUser: vi.fn(),
  };
  const userId = 'c91e90dc-0a6d-46e7-9be5-0a3b6b6025d8';
  const roleId = 'e73f4e3b-868c-4dd1-928a-0b595416d187';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserRolesController],
      providers: [{ provide: RolesService, useValue: rolesService }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.clearAllMocks();
  });

  it('assigns the role ID from the request DTO', async () => {
    const response = { message: 'Role berhasil diberikan' };
    rolesService.assignRoleToUser.mockResolvedValue(response);

    await request(app.getHttpServer())
      .post(`/users/${userId}/roles`)
      .send({ roleId })
      .expect(201)
      .expect(response);

    expect(rolesService.assignRoleToUser).toHaveBeenCalledWith(userId, roleId);
  });

  it('rejects an invalid role ID in the DTO', async () => {
    await request(app.getHttpServer())
      .post(`/users/${userId}/roles`)
      .send({ roleId: 'not-a-uuid' })
      .expect(400);

    expect(rolesService.assignRoleToUser).not.toHaveBeenCalled();
  });
});
