import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

export class CreateOrderItemDto {
  @IsUUID()
  readonly bookId: string;

  @IsInt()
  @Min(1)
  readonly quantity: number;
}

export class CreateOrderDto {
  @IsUUID()
  readonly customerId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  readonly orderNumber: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  readonly shippingRecipientName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  readonly shippingPhone: string;

  @IsString()
  @IsNotEmpty()
  readonly shippingAddress: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly shippingCity: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  readonly shippingPostalCode: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  readonly items: CreateOrderItemDto[];
}