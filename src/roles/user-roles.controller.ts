import {
  Body,
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { AssignRoleDto } from '../users/dto/assign-role.dto.js';
import { RolesService } from './roles.service.js';

@Controller('users/:userId/roles')
export class UserRolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  assign(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: AssignRoleDto,
  ) {
    return this.rolesService.assignRoleToUser(userId, dto.roleId);
  }

  @Delete(':roleId')
  remove(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
  ) {
    return this.rolesService.removeRoleFromUser(userId, roleId);
  }
}
