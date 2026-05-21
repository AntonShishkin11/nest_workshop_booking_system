import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role.enum';
import { WorkshopsService } from '../workshops/workshops.service';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingsRepository: Repository<Booking>,
    private readonly workshopsService: WorkshopsService,
  ) {}

  async findAllForUser(user: User) {
    const query = this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.workshop', 'workshop')
      .leftJoinAndSelect('workshop.createdBy', 'createdBy')
      .loadRelationCountAndMap('workshop.bookedSeats', 'workshop.bookings')
      .orderBy('booking.createdAt', 'DESC');

    if (user.role !== UserRole.Admin) {
      query.where('user.id = :userId', { userId: user.id });
    }

    const bookings = await query.getMany();
    return bookings.map((booking) => this.serialize(booking));
  }

  async create(dto: CreateBookingDto, user: User) {
    const workshop = await this.workshopsService.findEntityById(dto.workshop);

    if (workshop.startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('Cannot book a past workshop');
    }

    const duplicate = await this.bookingsRepository.exists({
      where: { user: { id: user.id }, workshop: { id: workshop.id } },
    });
    if (duplicate) {
      throw new BadRequestException('You already booked this workshop');
    }

    const bookedCount = await this.bookingsRepository.count({
      where: { workshop: { id: workshop.id } },
    });
    if (bookedCount >= workshop.capacity) {
      throw new BadRequestException('Workshop has no available seats');
    }

    const booking = await this.bookingsRepository.save(
      this.bookingsRepository.create({ user, workshop }),
    );
    return this.findOneForUser(booking.id, user);
  }

  async findOneForUser(id: number, user: User) {
    const booking = await this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.workshop', 'workshop')
      .leftJoinAndSelect('workshop.createdBy', 'createdBy')
      .loadRelationCountAndMap('workshop.bookedSeats', 'workshop.bookings')
      .where('booking.id = :id', { id })
      .getOne();

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    if (user.role !== UserRole.Admin && booking.user.id !== user.id) {
      throw new ForbiddenException('You can access only your bookings');
    }

    return this.serialize(booking);
  }

  async remove(id: number, user: User) {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    if (user.role !== UserRole.Admin && booking.user.id !== user.id) {
      throw new ForbiddenException('You can delete only your bookings');
    }

    await this.bookingsRepository.remove(booking);
  }

  private serialize(booking: Booking) {
    return {
      id: booking.id,
      user: {
        id: booking.user.id,
        username: booking.user.username,
        email: booking.user.email,
        role: booking.user.role,
      },
      workshop: booking.workshop.id,
      workshopDetail: this.workshopsService.serialize(booking.workshop),
      createdAt: booking.createdAt,
    };
  }
}

