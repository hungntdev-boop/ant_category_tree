import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CategoryDto {
    @ApiProperty()
    @IsOptional()
    @IsNumber()
    id?: number

    @ApiProperty()
    @IsOptional()
    @IsString()
    name_vi: string;

    @ApiProperty()
    @IsOptional()
    @IsString()
    name_en: string;

    @ApiProperty()
    @IsOptional()
    @IsString()
    slug: string;

    @ApiProperty()
    @IsOptional()
    @IsNumber()
    order: number;

    @ApiProperty()
    @IsOptional()
    @IsString()
    creator_id: string | null;

    @ApiProperty()
    @IsOptional()
    @IsString()
    modifier_id: string | null;

    @ApiProperty()
    @IsOptional()
    @IsNumber()
    parent_id?: number | null;
}

export class PatchOrderDto {
    @ApiProperty()
    @IsString()
    id: string;

    @ApiProperty()
    @IsNumber()
    order: number;

    @ApiProperty()
    @IsOptional()
    @IsString()
    parent_id?: number;
}