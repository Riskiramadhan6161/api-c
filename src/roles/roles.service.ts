import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { UserRole } from './entities/user-role.entity.js';
import { RolePermission } from '../permissions/entities/permissions-role.entity.js';
import { Permission } from '../permissions/entities/permission.entity.js';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(createRoleDto: CreateRoleDto) {
    const normalizedName = createRoleDto.name?.trim();
    if (!normalizedName) {
      throw new BadRequestException('name role wajib diisi');
    }

    const existing = await this.roleRepository.findOne({
      where: { name: normalizedName },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(`Role "${normalizedName}" sudah ada`);
    }

    const role = this.roleRepository.create({
      ...createRoleDto,
      name: normalizedName,
      isActive: createRoleDto.isActive ?? true,
    });
    return await this.roleRepository.save(role);
  }

  async findAll(onlyActive?: boolean) {
    if (onlyActive) {
      return await this.roleRepository.find({ where: { isActive: true } });
    }
    return await this.roleRepository.find();
  }

  async findOne(id: number | string) {
    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      throw new BadRequestException('id role harus berupa angka');
    }

    const role = await this.roleRepository.findOne({
      where: { id: numericId as never },
    });
    if (!role) {
      throw new NotFoundException(`Role dengan id ${id} tidak ditemukan`);
    }
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);

    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const duplicate = await this.roleRepository.findOne({
        where: { name: updateRoleDto.name },
      });
      if (duplicate) {
        throw new ConflictException(`Role "${updateRoleDto.name}" sudah dipakai`);
      }
    }

    Object.assign(role, updateRoleDto);
    return await this.roleRepository.save(role);
  }

  async toggleActive(id: number, isActive?: boolean) {
    const role = await this.findOne(id);
    role.isActive = typeof isActive === 'boolean' ? isActive : !role.isActive;
    return await this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    await this.roleRepository.softRemove(role);
    return {
      message: `Role "${role.name}" berhasil dihapus`,
      id,
    };
  }

  async restore(id: number) {
    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      throw new BadRequestException('id role harus berupa angka');
    }

    const role = await this.roleRepository.findOne({
      where: { id: numericId as never },
      withDeleted: true,
    });
    if (!role) {
      throw new NotFoundException(`Role dengan id ${id} tidak ditemukan`);
    }
    await this.roleRepository.restore(numericId);
    return await this.findOne(numericId);
  }

  async assignRole(userId: number | string, roleId: number | string) {
    await this.findOne(roleId);

    const existing = await this.userRoleRepository.findOne({
      where: { userId, roleId } as never,
    });
    if (existing) {
      return existing;
    }

    const userRole = this.userRoleRepository.create({
      userId,
      roleId,
    } as never);

    return await this.userRoleRepository.save(userRole);
  }

  async unassignRole(userId: number | string, roleId: number | string) {
    const existing = await this.userRoleRepository.findOne({
      where: { userId, roleId } as never,
    });
    if (!existing) {
      throw new NotFoundException(
        `Relasi role ${roleId} untuk user ${userId} tidak ditemukan`,
      );
    }

    await this.userRoleRepository.remove(existing);
    return {
      message: `Role ${roleId} berhasil dilepas dari user ${userId}`,
    };
  }

  async assignPermission(roleId: number | string, permissionId: number | string) {
    const numericRoleId = Number(roleId);
    const numericPermissionId = Number(permissionId);

    if (Number.isNaN(numericRoleId) || Number.isNaN(numericPermissionId)) {
      throw new BadRequestException('roleId dan permissionId harus berupa angka');
    }

    await this.findOne(numericRoleId);

    const permission = await this.permissionRepository.findOne({
      where: { id: numericPermissionId as never },
    });
    if (!permission) {
      throw new NotFoundException(
        `Permission dengan id ${numericPermissionId} tidak ditemukan`,
      );
    }

    const existing = await this.rolePermissionRepository.findOne({
      where: {
        roleId: numericRoleId,
        permissionId: numericPermissionId,
      },
    });
    if (existing) {
      return existing;
    }

    const rolePermission = this.rolePermissionRepository.create({
      roleId: numericRoleId,
      permissionId: numericPermissionId,
    });

    return await this.rolePermissionRepository.save(rolePermission);
  }

  async unassignPermission(
    roleId: number | string,
    permissionId: number | string,
  ) {
    const numericRoleId = Number(roleId);
    const numericPermissionId = Number(permissionId);

    if (Number.isNaN(numericRoleId) || Number.isNaN(numericPermissionId)) {
      throw new BadRequestException('roleId dan permissionId harus berupa angka');
    }

    const existing = await this.rolePermissionRepository.findOne({
      where: {
        roleId: numericRoleId,
        permissionId: numericPermissionId,
      },
    });
    if (!existing) {
      throw new NotFoundException(
        `Permission ${numericPermissionId} tidak terhubung ke role ${numericRoleId}`,
      );
    }

    await this.rolePermissionRepository.remove(existing);
    return {
      message: `Permission ${numericPermissionId} berhasil dilepas dari role ${numericRoleId}`,
    };
  }
}