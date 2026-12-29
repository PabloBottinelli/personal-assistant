import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, IsEnum } from 'class-validator';
import { PaymentMethodType } from '../../generated/prisma/client.js';

export class CreatePaymentMethodDto {
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    name!: string;

    @IsEnum(PaymentMethodType)
    type!: PaymentMethodType;
}
