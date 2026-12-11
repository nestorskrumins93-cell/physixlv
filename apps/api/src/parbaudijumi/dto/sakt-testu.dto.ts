import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class SaktTestuDto {
  @IsIn(['viegla', 'videja', 'gruta'], { message: 'Nederiga grutibas pakape.' })
  grutiba!: 'viegla' | 'videja' | 'gruta';

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(14)
  skaits?: number;
}
