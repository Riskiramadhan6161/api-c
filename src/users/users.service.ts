import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  private users: Array<CreateUserDto & { id: number }> = [];
  private seq = 1;

  create(createUserDto: CreateUserDto) {
    const newUser = { id: this.seq++, ...createUserDto };
    this.users.push(newUser);
    return newUser;
  }

  findAll() {
    return this.users;
  }

  findOne(id: number) {
    return this.users.find((u) => u.id === id) ?? null;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    this.users[idx] = { ...this.users[idx], ...updateUserDto };
    return this.users[idx];
  }

  remove(id: number) {
    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    const [deleted] = this.users.splice(idx, 1);
    return deleted;
  }
}