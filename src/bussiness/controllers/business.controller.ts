import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/auth/decorator/user.decorator';
import { Roles } from 'src/auth/decorator/roles.decorator';
import { JwtAuthGuard } from 'src/auth/jwt-auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/jwt-auth/roles.guard';
import { User } from 'src/shared/entities/user.entity';
import { BusinessService } from '../services/business.service';
import { CreateBusinessDto } from '../dto/create-business.dto';
import { UpdateBusinessDto } from '../dto/update-business.dto';
import { BusinessQueryDto } from '../dto/business-query.dto';

@ApiTags('business')
@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Registrar un negocio — usuario autenticado' })
  create(@Body() dto: CreateBusinessDto, @CurrentUser() user: User) {
    return this.businessService.create(dto, user);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Listar negocios paginados — solo ADMIN' })
  findAll(@Query() query: BusinessQueryDto) {
    return this.businessService.findAll(query);
  }

  @Get('my-business')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Obtener el negocio del usuario autenticado' })
  findMyBusiness(@CurrentUser() user: User) {
    return this.businessService.findMyBusiness(user.id_usuario);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Obtener un negocio por ID — solo ADMIN' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.businessService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Actualizar un negocio — solo ADMIN' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBusinessDto) {
    return this.businessService.update(id, dto);
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Aprobar un negocio — solo ADMIN' })
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.businessService.approve(id);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Rechazar un negocio — solo ADMIN' })
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.businessService.reject(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Eliminar un negocio — solo ADMIN' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.businessService.remove(id);
  }
}
