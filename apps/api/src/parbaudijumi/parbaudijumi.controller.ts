import { Body, Controller, Get, Inject, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { PieprasijumsArLietotaju } from '../drosiba/drosiba.tipi.js';
import { NeobligatsLietotajsSargs } from '../drosiba/neobligats-lietotajs.guard.js';
import { DienasAtbildeDto, IesniegtTestuDto, ParbauditVienuDto } from './dto/iesniegt-testu.dto.js';
import { SaktTestuDto } from './dto/sakt-testu.dto.js';
import { ParbaudijumiServiss } from './parbaudijumi.service.js';

@Controller('parbaudijumi')
@UseGuards(NeobligatsLietotajsSargs)
export class ParbaudijumiKontrolieris {
  constructor(@Inject(ParbaudijumiServiss) private readonly serviss: ParbaudijumiServiss) {}

  @Post('sakt')
  saktTestu(@Body() dati: SaktTestuDto, @Req() req: PieprasijumsArLietotaju) {
    return this.serviss.saktTestu(dati.grutiba, Boolean(req.lietotajs?.premium));
  }

  @Post('atbilde')
  parbauditVienu(@Body() dati: ParbauditVienuDto) {
    return this.serviss.parbauditVienu(dati.sesijasId, dati.jautajumaId, dati.atbilde);
  }

  @Post('iesniegt')
  iesniegtTestu(@Body() dati: IesniegtTestuDto) {
    return this.serviss.iesniegtTestu(dati.sesijasId, dati.atbildes);
  }

  @Get('diena')
  iegutDienasUzdevumu(@Query('diena') diena?: string) {
    const tagad = new Date().toISOString().slice(0, 10);
    return this.serviss.iegutDienasUzdevumu(diena || tagad);
  }

  @Post('diena')
  parbauditDienasUzdevumu(@Body() dati: DienasAtbildeDto) {
    return this.serviss.parbauditDienasUzdevumu(dati.diena, dati.atbilde);
  }
}
