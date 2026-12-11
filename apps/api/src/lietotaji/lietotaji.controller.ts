import { Body, Controller, Get, Inject, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AdministratorsSargs } from '../drosiba/administrators.guard.js';
import type { PieprasijumsArLietotaju } from '../drosiba/drosiba.tipi.js';
import { LietotajsSargs } from '../drosiba/lietotajs.guard.js';
import { EpastsDto } from './dto/epasts.dto.js';
import { PieskirtPremiumDto } from './dto/pieskirt-premium.dto.js';
import { SaglabatProgresuDto } from './dto/saglabat-progresu.dto.js';
import { LietotajiServiss } from './lietotaji.service.js';

@Controller('lietotaji')
export class LietotajiKontrolieris {
  constructor(@Inject(LietotajiServiss) private readonly serviss: LietotajiServiss) {}

  @Get('statuss')
  @UseGuards(LietotajsSargs)
  iegutStatusu(@Req() req: PieprasijumsArLietotaju) {
    return this.serviss.iegutStatusu(req.lietotajs!);
  }

  @Get('progress')
  @UseGuards(LietotajsSargs)
  iegutProgresu(@Req() req: PieprasijumsArLietotaju) {
    return this.serviss.iegutProgresu(req.lietotajs!.id);
  }

  @Put('progress')
  @UseGuards(LietotajsSargs)
  saglabatProgresu(@Req() req: PieprasijumsArLietotaju, @Body() dati: SaglabatProgresuDto) {
    return this.serviss.saglabatProgresu(req.lietotajs!.id, dati.dati);
  }

  @Get('admin/saraksts')
  @UseGuards(AdministratorsSargs)
  sarakstitAdminLietotajus() {
    return this.serviss.sarakstitAdminLietotajus();
  }

  @Post('admin/pieskirt')
  @UseGuards(AdministratorsSargs)
  pieskirtPremium(@Req() req: PieprasijumsArLietotaju, @Body() ievade: PieskirtPremiumDto) {
    const pieskirejs = req.lietotajs?.epasts || 'admin-secret';
    return this.serviss.pieskirtPremium(ievade.epasts, ievade.menesi ?? 1, pieskirejs);
  }

  @Post('admin/atcelt')
  @UseGuards(AdministratorsSargs)
  atceltPremium(@Req() req: PieprasijumsArLietotaju, @Body() ievade: EpastsDto) {
    const atcelejs = req.lietotajs?.epasts || 'admin-secret';
    return this.serviss.atceltPremium(ievade.epasts, atcelejs);
  }
}
