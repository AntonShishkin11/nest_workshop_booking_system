import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { IsFutureDate } from '../../common/validators/is-future-date.validator';

export class CreateWorkshopDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsFutureDate()
  startsAt: string;

  @IsInt()
  @Min(1)
  durationMinutes: number;

  @IsInt()
  @Min(1)
  capacity: number;
}

