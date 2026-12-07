import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RolesService } from './roles.service.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { AssignRoleDto } from './dto/assign-role.dto.js';
import { AssignPermissionDto } from './dto/assign-permission.dto.js';

@ApiTags('Roles')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }

  // Contoh: GET /roles atau GET /roles?active=true
  @Get()
  findAll(
    @Query('active', new ParseBoolPipe({ optional: true })) active?: boolean,
  ) {
    return this.rolesService.findAll(active);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.rolesService.update(id, updateRoleDto);
  }

  // ON / OFF role (bisa kirim body { "isActive": false } atau kosongkan untuk balik status)
  @Patch(':id/toggle')
  toggleActive(
    @Param('id', ParseIntPipe) id: number,
    @Body('isActive') isActive?: boolean,
  ) {
    return this.rolesService.toggleActive(id, isActive);
  }

  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.restore(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rolesService.remove(id);
  }

  // Assign role ke user (add)
  @Post('assign')
  assignRole(@Body() assignRoleDto: AssignRoleDto) {
    return this.rolesService.assignRole(assignRoleDto.userId, assignRoleDto.roleId);
  }

  // Hapus role dari user (delete)
  @Delete('assign/:userId/:roleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  unassignRole(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ) {
    return this.rolesService.unassignRole(userId, roleId);
  }

  // Assign permission ke role (add)
  @Post(':roleId/permissions')
  assignPermission(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Body() dto: AssignPermissionDto,
  ) {
    return this.rolesService.assignPermission(roleId, dto.permissionId);
  }

  // Hapus permission dari role (delete)
  @Delete(':roleId/permissions/:permissionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  unassignPermission(
    @Param('roleId', ParseIntPipe) roleId: number,
    @Param('permissionId', ParseIntPipe) permissionId: number,
  ) {
    return this.rolesService.unassignPermission(roleId, permissionId);
  }
}