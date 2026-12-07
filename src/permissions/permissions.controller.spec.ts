import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsController } from './permissions.controller.js';
import { RolesService } from '../roles/roles.service.js';

describe('PermissionsController', () => {
  let controller: PermissionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PermissionsController],
      providers: [
        {
          provide: RolesService,
          useValue: {
            findAllPermissions: vi.fn(),
            findPermissionById: vi.fn(),
            createPermission: vi.fn(),
            updatePermission: vi.fn(),
            removePermission: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PermissionsController>(PermissionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
