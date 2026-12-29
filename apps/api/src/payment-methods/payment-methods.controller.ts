import { Body, Controller, Get, Post } from '@nestjs/common';
import { PaymentMethodsService } from './payment-methods.service.js';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto.js';

@Controller('payment-methods')
export class PaymentMethodsController {
    constructor(private readonly paymentMethodsService: PaymentMethodsService) { }

    @Get()
    findAll() {
        return this.paymentMethodsService.findAll();
    }

    @Post()
    create(@Body() dto: CreatePaymentMethodDto) {
        return this.paymentMethodsService.create(dto);
    }
}
