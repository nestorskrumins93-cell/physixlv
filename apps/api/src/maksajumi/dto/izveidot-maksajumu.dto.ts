import { IsIn } from 'class-validator';

export class IzveidotMaksajumuDto {
  @IsIn(['menesha', 'gada'], { message: 'Plana veidam jabut menesha vai gada.' })
  plans!: 'menesha' | 'gada';
}
