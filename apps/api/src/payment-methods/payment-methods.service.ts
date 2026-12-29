import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto.js';

@Injectable()
export class PaymentMethodsService {
    constructor(private readonly prisma: PrismaService) { }

    findAll() {
        return this.prisma.paymentMethod.findMany({
            orderBy: { name: 'asc' }
        })
    }

    async create(dto: CreatePaymentMethodDto) {
        try {
            return await this.prisma.paymentMethod.create({
                data: { name: dto.name, type: dto.type }
            })
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('El método de pago ya existe.');
            }

            throw error;
        }
    }
}
