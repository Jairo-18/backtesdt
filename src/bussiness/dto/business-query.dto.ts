import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export class BusinessQueryDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Filtrar por estado', enum: ['Pending', 'Active', 'Rejected'] })
  @IsOptional()
  @IsEnum(['Pending', 'Active', 'Rejected'])
  status?: 'Pending' | 'Active' | 'Rejected';

  @ApiPropertyOptional({ description: 'Buscar por nombre de negocio o propietario' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'DESC' })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC';
}
