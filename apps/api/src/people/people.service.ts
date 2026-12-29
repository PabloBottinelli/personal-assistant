import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePersonDto } from './dto/create-person.dto.js';

@Injectable()
export class PeopleService {
    constructor(private readonly prisma: PrismaService) { }

    findAll() {
        return this.prisma.person.findMany({
            orderBy: { name: 'asc' }
        });
    }

    async create(dto: CreatePersonDto) {
        try {
            return await this.prisma.person.create({
                data: { name: dto.name }
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('La persona ya existe.');
            }

            throw error;
        }
    }
}
