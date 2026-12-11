import { Body, Controller, Get, Inject, Post, Req, UseGuards } from '@nestjs/common';
import type { PieprasijumsArLietotaju } from '../drosiba/drosiba.tipi.js';
import { LietotajsSargs } from '../drosiba/lietotajs.guard.js';
import { IzveidotMaksajumuDto } from './dto/izveidot-maksajumu.dto.js';
import { MaksajumiServiss } from './maksajumi.service.js';

@Controller('maksajumi')
export class MaksajumiKontrolieris {
  constructor(@Inject(MaksajumiServiss) private readonly serviss: MaksajumiServiss) {}

  @Get('plani')
  iegutPlanus() {
    return this.serviss.iegutPlanus();
  }

  @Post('checkout')
  @UseGuards(LietotajsSargs)
  izveidotCheckout(@Req() req: PieprasijumsArLietotaju, @Body() dati: IzveidotMaksajumuDto) {
    return this.serviss.izveidotCheckout(req.lietotajs!, dati.plans);
  }
}
