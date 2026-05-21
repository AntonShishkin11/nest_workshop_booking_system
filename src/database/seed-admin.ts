import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcryptjs';
import { AppModule } from '../app.module';
import { UserRole } from '../users/user-role.enum';
import { UsersService } from '../users/users.service';

async function seedAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const config = app.get(ConfigService);
  const usersService = app.get(UsersService);

  const username = config.get<string>('ADMIN_USERNAME', 'admin');
  const email = config.get<string>('ADMIN_EMAIL', 'admin@example.com');
  const password = config.get<string>('ADMIN_PASSWORD', 'admin12345');

  const existingAdmin = await usersService.findByUsernameWithPassword(username);
  if (!existingAdmin) {
    await usersService.create({
      username,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: UserRole.Admin,
    });
    console.log(`Admin user "${username}" created`);
  } else {
    console.log(`Admin user "${username}" already exists`);
  }

  await app.close();
}

seedAdmin();
