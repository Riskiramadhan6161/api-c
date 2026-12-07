import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Author } from '../authors/entities/author.entity.js';
import { AuthorController } from '../author/author.controller.js';
import { AuthorService } from '../author/author.service.js';
import { AuthorModule } from '../author/author.module.js';


@Module({
  imports: [TypeOrmModule.forFeature([Author])],
  controllers: [AuthorController],
  providers: [AuthorService],
})
export class AuthorsModule {}