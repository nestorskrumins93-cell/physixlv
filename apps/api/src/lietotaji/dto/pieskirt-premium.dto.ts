import { IsEmail, IsInt, IsOptional, Max, Min } from 'class-validator';

export class PieskirtPremiumDto {
  @IsEmail({}, { message: 'Ievadi derigu e-pasta adresi.' })
  epasts!: string;

  @IsOptional()
  @IsInt({ message: 'Menesu skaitam jabut veselam skaitlim.' })
  @Min(1, { message: 'Vismaz 1 menesis.' })
  @Max(24, { message: 'Ne vairak ka 24 menesi.' })
  menesi?: number;
}
