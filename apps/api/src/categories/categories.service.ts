import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) { }

  findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findFirst({
      where: { name: { equals: dto.name, mode: 'insensitive' } }
    });

    if (existing) throw new ConflictException('La categoría ya existe.');

    try {
      return await this.prisma.category.create({
        data: { name: dto.name }
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('La categoría ya existe.');
      }

      throw error;
    }
  }
}
