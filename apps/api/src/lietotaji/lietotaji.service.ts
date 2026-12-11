import { BadRequestException, Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { AutentificetsLietotajs } from '../drosiba/drosiba.tipi.js';
import { SupabaseServiss } from '../drosiba/supabase.service.js';

@Injectable()
export class LietotajiServiss {
  constructor(@Inject(SupabaseServiss) private readonly supabase: SupabaseServiss) {}

  iegutStatusu(lietotajs: AutentificetsLietotajs) {
    return {
      ok: true,
      id: lietotajs.id,
      epasts: lietotajs.epasts,
      premium: lietotajs.premium,
      derigsLidz: lietotajs.premiumLidz,
      admins: lietotajs.admins,
    };
  }

  async iegutProgresu(lietotajaId: string) {
    const dati = await this.supabase.iegutProgresu(lietotajaId);
    return { ok: true, dati: dati || {} };
  }

  async saglabatProgresu(lietotajaId: string, dati: Record<string, unknown>) {
    const saglabats = await this.supabase.saglabatProgresu(lietotajaId, dati);
    if (!saglabats) throw new ServiceUnavailableException('Neizdevas saglabat progresu makoni.');
    return { ok: true };
  }

  async sarakstitAdminLietotajus() {
    try {
      const rez = await this.supabase.sarakstitLietotajus();
      return { ok: true, konfigurets: true, kolonnaEksiste: rez.kolonnaEksiste, lietotaji: rez.saraksts };
    } catch (kluda) {
      throw new ServiceUnavailableException(kluda instanceof Error ? kluda.message : 'Neizdevas ieladet lietotajus.');
    }
  }

  async pieskirtPremium(epasts: string, menesi: number, pieskirejs: string) {
    try {
      const rez = await this.supabase.pieskirtPremium(epasts.trim().toLowerCase(), menesi, pieskirejs);
      return { ok: true, epasts: rez.epasts, premium: true, menesi, derigsLidz: rez.derigsLidz };
    } catch (kluda) {
      throw new BadRequestException(kluda instanceof Error ? kluda.message : 'Neizdevas pieskirt Pro.');
    }
  }

  async atceltPremium(epasts: string, atcelejs: string) {
    try {
      const rez = await this.supabase.atceltPremium(epasts.trim().toLowerCase(), atcelejs);
      return { ok: true, epasts: rez.epasts, premium: false };
    } catch (kluda) {
      throw new BadRequestException(kluda instanceof Error ? kluda.message : 'Neizdevas atcelt Pro.');
    }
  }
}
