import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createPaginationResponse } from 'src/common/pagination.helper';
import { BusinessRepository } from 'src/shared/repositories/business.repository';
import { CategoryRepository } from 'src/shared/repositories/category.repository';
import { TagsRepository } from 'src/shared/repositories/tags.repository';
import { Tag } from 'src/shared/entities/tags.entity';
import { User } from 'src/shared/entities/user.entity';
import { BusinessStatus } from 'src/shared/entities/business.entity';
import { CreateBusinessDto } from '../dto/create-business.dto';
import { UpdateBusinessDto } from '../dto/update-business.dto';
import { BusinessQueryDto } from '../dto/business-query.dto';

@Injectable()
export class BusinessService {
  constructor(
    private readonly businessRepository: BusinessRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly tagsRepository: TagsRepository,
  ) {}

  async create(dto: CreateBusinessDto, user: User) {
    const existing = await this.businessRepository.findOne({
      where: { user: { id_usuario: user.id_usuario } },
    });
    if (existing) {
      throw new BadRequestException('Ya tienes un negocio registrado.');
    }

    const category = await this.categoryRepository.findOne({
      where: { id_category: dto.categoryIdCategory },
    });
    if (!category) {
      throw new BadRequestException('La categoría especificada no existe.');
    }

    let tags: Tag[] = [];
    if (dto.tagIds?.length) {
      tags = await this.tagsRepository.findByIds(dto.tagIds);
    }

    const business = this.businessRepository.create({
      businessName: dto.businessName,
      description: dto.description,
      address: dto.address,
      phone: dto.phone,
      emailBusiness: dto.emailBusiness,
      website: dto.website,
      instagramUrl: dto.instagramUrl,
      facebookUrl: dto.facebookUrl,
      xUrl: dto.xUrl,
      latitude: dto.latitude,
      longitude: dto.longitude,
      schedule: dto.schedule,
      status: BusinessStatus.PENDING,
      category,
      tags,
      user,
    });

    const saved = await this.businessRepository.save(business);
    return this.findOne(saved.id_business);
  }

  async findAll(query: BusinessQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.businessRepository
      .createQueryBuilder('business')
      .leftJoinAndSelect('business.category', 'category')
      .leftJoinAndSelect('business.tags', 'tags')
      .leftJoinAndSelect('business.user', 'user')
      .leftJoinAndSelect('user.perfil', 'perfil');

    if (query.status) {
      qb.andWhere('business.status = :status', { status: query.status });
    }

    if (query.search) {
      qb.andWhere(
        '(business.businessName ILIKE :s OR perfil.nombre ILIKE :s OR user.email ILIKE :s)',
        { s: `%${query.search}%` },
      );
    }

    qb.orderBy('business.createdAt', query.order ?? 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();
    return createPaginationResponse(data, total, page, limit);
  }

  async findMyBusiness(userId: number) {
    const business = await this.businessRepository.findOne({
      where: { user: { id_usuario: userId } },
      relations: ['category', 'tags'],
    });
    return business ?? null;
  }

  async findOne(id: number) {
    const business = await this.businessRepository.findOne({
      where: { id_business: id },
      relations: ['category', 'tags', 'user', 'user.perfil'],
    });
    if (!business) throw new NotFoundException('Negocio no encontrado.');
    return business;
  }

  async update(id: number, dto: UpdateBusinessDto) {
    const business = await this.findOne(id);

    if (dto.categoryIdCategory) {
      const category = await this.categoryRepository.findOne({
        where: { id_category: dto.categoryIdCategory },
      });
      if (!category)
        throw new BadRequestException('La categoría especificada no existe.');
      business.category = category;
    }

    if (dto.tagIds !== undefined) {
      business.tags = dto.tagIds.length
        ? await this.tagsRepository.findByIds(dto.tagIds)
        : [];
    }

    Object.assign(business, {
      businessName: dto.businessName ?? business.businessName,
      description: dto.description ?? business.description,
      address: dto.address ?? business.address,
      phone: dto.phone ?? business.phone,
      emailBusiness: dto.emailBusiness ?? business.emailBusiness,
      website: dto.website ?? business.website,
      instagramUrl: dto.instagramUrl ?? business.instagramUrl,
      facebookUrl: dto.facebookUrl ?? business.facebookUrl,
      xUrl: dto.xUrl ?? business.xUrl,
      latitude: dto.latitude ?? business.latitude,
      longitude: dto.longitude ?? business.longitude,
      schedule: dto.schedule ?? business.schedule,
    });

    await this.businessRepository.save(business);
    return this.findOne(id);
  }

  async approve(id: number) {
    const business = await this.findOne(id);
    business.status = BusinessStatus.ACTIVE;
    await this.businessRepository.save(business);
    return {
      message: 'Negocio aprobado correctamente.',
      id_business: id,
      status: BusinessStatus.ACTIVE,
    };
  }

  async reject(id: number) {
    const business = await this.findOne(id);
    business.status = BusinessStatus.REJECTED;
    await this.businessRepository.save(business);
    return {
      message: 'Negocio rechazado.',
      id_business: id,
      status: BusinessStatus.REJECTED,
    };
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.businessRepository.delete({ id_business: id });
    return { message: 'Negocio eliminado correctamente.' };
  }
}
