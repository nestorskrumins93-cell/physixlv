import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class VienaAtbildeDto {
  @IsString()
  jautajumaId!: string;

  @IsString()
  atbilde!: string;
}

export class IesniegtTestuDto {
  @IsString()
  sesijasId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VienaAtbildeDto)
  atbildes!: VienaAtbildeDto[];
}

export class ParbauditVienuDto {
  @IsString()
  sesijasId!: string;

  @IsString()
  jautajumaId!: string;

  @IsString()
  atbilde!: string;
}

export class DienasAtbildeDto {
  @IsString()
  diena!: string;

  @IsString()
  atbilde!: string;
}
