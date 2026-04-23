import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoryRepository } from 'src/shared/repositories/category.repository';

@ApiTags('category')
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todas las categorías' })
  findAll() {
    return this.categoryRepository.find({ order: { category: 'ASC' } });
  }
}
