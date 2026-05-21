import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';
import { Booking } from './bookings/booking.entity';
import { Workshop } from './workshops/workshop.entity';
import { WorkshopsModule } from './workshops/workshops.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST', 'localhost'),
        port: config.get<number>('DATABASE_PORT', 5432),
        username: config.get<string>('DATABASE_USER', 'workshop_user'),
        password: config.get<string>('DATABASE_PASSWORD', 'workshop_password'),
        database: config.get<string>('DATABASE_NAME', 'workshop_booking_nest'),
        entities: [User, Workshop, Booking],
        synchronize: config.get<string>('TYPEORM_SYNC', 'true') === 'true',
        retryAttempts: 10,
        retryDelay: 3000,
      }),
    }),
    UsersModule,
    AuthModule,
    WorkshopsModule,
    BookingsModule,
  ],
})
export class AppModule {}

