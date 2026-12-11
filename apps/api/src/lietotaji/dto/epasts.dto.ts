import { IsEmail } from 'class-validator';

export class EpastsDto {
  @IsEmail({}, { message: 'Ievadi derigu e-pasta adresi.' })
  epasts!: string;
}
