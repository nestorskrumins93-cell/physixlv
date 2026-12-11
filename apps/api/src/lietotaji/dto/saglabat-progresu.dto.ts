import { IsObject } from 'class-validator';

export class SaglabatProgresuDto {
  @IsObject({ message: 'Progresa datiem jabut objektam.' })
  dati!: Record<string, unknown>;
}
