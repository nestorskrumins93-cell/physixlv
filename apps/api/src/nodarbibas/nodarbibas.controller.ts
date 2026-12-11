import { Controller, Get, Inject, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import type { PieprasijumsArLietotaju } from '../drosiba/drosiba.tipi.js';
import { NeobligatsLietotajsSargs } from '../drosiba/neobligats-lietotajs.guard.js';
import { NodarbibasServiss } from './nodarbibas.service.js';

@Controller('nodarbibas')
@UseGuards(NeobligatsLietotajsSargs)
export class NodarbibasKontrolieris {
  constructor(@Inject(NodarbibasServiss) private readonly serviss: NodarbibasServiss) {}

  @Get('temas')
  iegutTemuSarakstu(@Req() req: PieprasijumsArLietotaju) {
    return this.serviss.iegutTemuSarakstu(Boolean(req.lietotajs?.premium));
  }

  @Get('temas/:id')
  iegutTemu(@Param('id') id: string, @Req() req: PieprasijumsArLietotaju) {
    return this.serviss.iegutTemu(id, Boolean(req.lietotajs?.premium));
  }

  @Get('temas/:id/soli/:indekss')
  iegutSoli(
    @Param('id') id: string,
    @Param('indekss', ParseIntPipe) indekss: number,
    @Req() req: PieprasijumsArLietotaju,
  ) {
    return this.serviss.iegutSoli(id, indekss, Boolean(req.lietotajs?.premium));
  }

  @Get('simulacijas')
  iegutSimulacijuSarakstu(@Req() req: PieprasijumsArLietotaju) {
    return this.serviss.iegutSimulacijuSarakstu(Boolean(req.lietotajs?.premium));
  }

  @Get('simulacijas/:id')
  iegutSimulaciju(@Param('id') id: string, @Req() req: PieprasijumsArLietotaju) {
    return this.serviss.iegutSimulaciju(id, Boolean(req.lietotajs?.premium));
  }
}
