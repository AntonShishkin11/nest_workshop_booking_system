import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { CreateWorkshopDto } from './dto/create-workshop.dto';
import { UpdateWorkshopDto } from './dto/update-workshop.dto';
import { Workshop } from './workshop.entity';

@Injectable()
export class WorkshopsService {
  constructor(
    @InjectRepository(Workshop)
    private readonly workshopsRepository: Repository<Workshop>,
  ) {}

  async findAll() {
    const workshops = await this.workshopsRepository
      .createQueryBuilder('workshop')
      .leftJoinAndSelect('workshop.createdBy', 'createdBy')
      .loadRelationCountAndMap('workshop.bookedSeats', 'workshop.bookings')
      .orderBy('workshop.startsAt', 'ASC')
      .getMany();

    return workshops.map((workshop) => this.serialize(workshop));
  }

  async findOne(id: number) {
    const workshop = await this.workshopsRepository
      .createQueryBuilder('workshop')
      .leftJoinAndSelect('workshop.createdBy', 'createdBy')
      .loadRelationCountAndMap('workshop.bookedSeats', 'workshop.bookings')
      .where('workshop.id = :id', { id })
      .getOne();

    if (!workshop) {
      throw new NotFoundException('Workshop not found');
    }

    return this.serialize(workshop);
  }

  async findEntityById(id: number): Promise<Workshop> {
    const workshop = await this.workshopsRepository.findOneBy({ id });
    if (!workshop) {
      throw new NotFoundException('Workshop not found');
    }
    return workshop;
  }

  async create(dto: CreateWorkshopDto, createdBy: User) {
    const workshop = await this.workshopsRepository.save(
      this.workshopsRepository.create({
        ...dto,
        startsAt: new Date(dto.startsAt),
        createdBy,
      }),
    );
    return this.findOne(workshop.id);
  }

  async update(id: number, dto: UpdateWorkshopDto) {
    const workshop = await this.findEntityById(id);
    Object.assign(workshop, {
      ...dto,
      startsAt: dto.startsAt ? new Date(dto.startsAt) : workshop.startsAt,
    });
    await this.workshopsRepository.save(workshop);
    return this.findOne(id);
  }

  async remove(id: number) {
    const workshop = await this.findEntityById(id);
    await this.workshopsRepository.remove(workshop);
  }

  serialize(workshop: Workshop & { bookedSeats?: number }) {
    const bookedSeats = Number(workshop.bookedSeats ?? 0);
    return {
      id: workshop.id,
      title: workshop.title,
      description: workshop.description,
      startsAt: workshop.startsAt,
      durationMinutes: workshop.durationMinutes,
      capacity: workshop.capacity,
      bookedSeats,
      availableSeats: Math.max(workshop.capacity - bookedSeats, 0),
      createdBy: workshop.createdBy
        ? {
            id: workshop.createdBy.id,
            username: workshop.createdBy.username,
            email: workshop.createdBy.email,
            role: workshop.createdBy.role,
          }
        : null,
      createdAt: workshop.createdAt,
      updatedAt: workshop.updatedAt,
    };
  }
}

