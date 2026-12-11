import { Injectable } from '@nestjs/common';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import type { AdminLietotajaRinda, AutentificetsLietotajs, ProfilaRinda } from './drosiba.tipi.js';

const NOKLUSEJUMA_URL = 'https://tmwfoaopkkftncurdlds.supabase.co';
const NOKLUSEJUMA_ADMINS = 'nestorsgames1337@gmail.com';

function notiritVirkni(vertiba: string | undefined): string {
  return (vertiba || '').trim().replace(/^['"]+|['"]+$/g, '').trim();
}

function pievienotMenesusUtc(sakums: Date, menesi: number): Date {
  const datums = new Date(sakums.getTime());
  const diena = datums.getUTCDate();
  datums.setUTCMonth(datums.getUTCMonth() + menesi);
  if (datums.getUTCDate() < diena) datums.setUTCDate(0);
  return datums;
}

function salidzinatSlepeni(dotais: string, gaiditais: string): boolean {
  if (!dotais || !gaiditais) return false;
  const a = crypto.createHash('sha256').update(dotais).digest();
  const b = crypto.createHash('sha256').update(gaiditais).digest();
  return crypto.timingSafeEqual(a, b);
}

@Injectable()
export class SupabaseServiss {
  private klients: SupabaseClient | null = null;

  private iegutKonfiguraciju() {
    const adrese =
      notiritVirkni(process.env.SUPABASE_URL) ||
      notiritVirkni(process.env.NEXT_PUBLIC_SUPABASE_URL) ||
      NOKLUSEJUMA_URL;
    const servisaAtslega = notiritVirkni(process.env.SUPABASE_SERVICE_ROLE_KEY).replace(/[\r\n]+/g, '');
    const adminuEpasti = (notiritVirkni(process.env.ADMIN_EMAIL) || NOKLUSEJUMA_ADMINS)
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const adminaNoslepums = notiritVirkni(process.env.ADMIN_SECRET);
    return { adrese, servisaAtslega, adminuEpasti, adminaNoslepums };
  }

  iegutKlientu(): SupabaseClient | null {
    if (this.klients) return this.klients;
    const { adrese, servisaAtslega } = this.iegutKonfiguraciju();
    if (!servisaAtslega) return null;
    this.klients = createClient(adrese, servisaAtslega, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    return this.klients;
  }

  vaiKonfigurets(): boolean {
    return Boolean(this.iegutKonfiguraciju().servisaAtslega);
  }

  vaiAdminaNoslepumsDerigs(atslega: string | undefined): boolean {
    const { adminaNoslepums } = this.iegutKonfiguraciju();
    return Boolean(atslega && adminaNoslepums && salidzinatSlepeni(atslega.trim(), adminaNoslepums));
  }

  vaiIrAdmins(epasts: string | undefined, apstiprinats: boolean): boolean {
    if (!epasts || !apstiprinats) return false;
    return this.iegutKonfiguraciju().adminuEpasti.includes(epasts.trim().toLowerCase());
  }

  async parbauditPilnvaru(pilnvara: string): Promise<AutentificetsLietotajs | null> {
    const klients = this.iegutKlientu();
    if (!klients || !pilnvara) return null;
    try {
      const { data, error } = await klients.auth.getUser(pilnvara);
      if (error || !data.user) return null;
      return await this.uzbuvetLietotajaStatusu(data.user);
    } catch {
      return null;
    }
  }

  private async nolasitProfilu(lietotajaId: string): Promise<ProfilaRinda | null> {
    const klients = this.iegutKlientu();
    if (!klients) return null;
    const pirmais = await klients
      .from('profili')
      .select('id, premium, premium_lidz')
      .eq('id', lietotajaId)
      .maybeSingle<ProfilaRinda>();
    if (!pirmais.error) return pirmais.data;
    const rezerve = await klients
      .from('profili')
      .select('id, premium')
      .eq('id', lietotajaId)
      .maybeSingle<ProfilaRinda>();
    return rezerve.error ? null : rezerve.data;
  }

  private vaiPremiumAktivs(profils: ProfilaRinda | null, metaLidz: string | null): { aktivs: boolean; lidz: string | null } {
    const lidz = profils?.premium_lidz || metaLidz;
    if (profils) {
      const laiks = lidz ? Date.parse(lidz) : NaN;
      const aktivs = profils.premium && (!lidz || Number.isNaN(laiks) || laiks > Date.now());
      return { aktivs, lidz: aktivs ? lidz || null : null };
    }
    const metaLaiks = metaLidz ? Date.parse(metaLidz) : NaN;
    const metaAktivs = !Number.isNaN(metaLaiks) && metaLaiks > Date.now();
    return { aktivs: metaAktivs, lidz: metaAktivs ? metaLidz : null };
  }

  private async uzbuvetLietotajaStatusu(lietotajs: User): Promise<AutentificetsLietotajs> {
    const profils = await this.nolasitProfilu(lietotajs.id);
    const meta = (lietotajs.app_metadata || {}) as Record<string, unknown>;
    const metaLidz = typeof meta.premium_until === 'string' ? meta.premium_until : null;
    const { aktivs, lidz } = this.vaiPremiumAktivs(profils, metaLidz);
    const apstiprinats = Boolean(lietotajs.email_confirmed_at || lietotajs.confirmed_at);
    const epasts = (lietotajs.email || '').trim().toLowerCase();
    return {
      id: lietotajs.id,
      epasts,
      premium: aktivs,
      premiumLidz: lidz,
      admins: this.vaiIrAdmins(epasts, apstiprinats),
    };
  }

  async iegutProgresu(lietotajaId: string): Promise<Record<string, unknown> | null> {
    const klients = this.iegutKlientu();
    if (!klients) return null;
    const { data, error } = await klients
      .from('progress')
      .select('dati')
      .eq('lietotajs_id', lietotajaId)
      .maybeSingle<{ dati: Record<string, unknown> }>();
    if (error || !data) return null;
    return data.dati;
  }

  async saglabatProgresu(lietotajaId: string, dati: Record<string, unknown>): Promise<boolean> {
    const klients = this.iegutKlientu();
    if (!klients) return false;
    const { error } = await klients
      .from('progress')
      .upsert({ lietotajs_id: lietotajaId, dati, atjaunots: new Date().toISOString() });
    return !error;
  }

  async sarakstitLietotajus(): Promise<{ saraksts: AdminLietotajaRinda[]; kolonnaEksiste: boolean }> {
    const klients = this.iegutKlientu();
    if (!klients) throw new Error('Serveri nav iestatits SUPABASE_SERVICE_ROLE_KEY.');
    const visi = await this.ieladetVisusAuthLietotajus(klients);
    const { karte, kolonnaEksiste } = await this.nolasitVisusProfilaIerakstus(klients);
    const saraksts = visi
      .filter((u) => Boolean(u.email))
      .map((u) => this.parveidotAdminRindu(u, karte.get(u.id) || null))
      .sort((a, b) => Number(b.premium) - Number(a.premium) || a.epasts.localeCompare(b.epasts));
    return { saraksts, kolonnaEksiste };
  }

  private async ieladetVisusAuthLietotajus(klients: SupabaseClient): Promise<User[]> {
    const saraksts: User[] = [];
    for (let lapa = 1; lapa <= 25; lapa++) {
      const { data, error } = await klients.auth.admin.listUsers({ page: lapa, perPage: 200 });
      if (error) throw new Error(error.message);
      saraksts.push(...data.users);
      if (data.users.length < 200) break;
    }
    return saraksts;
  }

  private async nolasitVisusProfilaIerakstus(
    klients: SupabaseClient,
  ): Promise<{ karte: Map<string, ProfilaRinda>; kolonnaEksiste: boolean }> {
    let kolonnaEksiste = true;
    let rez = await klients.from('profili').select('id, premium, premium_lidz');
    if (rez.error) {
      kolonnaEksiste = false;
      rez = await klients.from('profili').select('id, premium');
    }
    const karte = new Map<string, ProfilaRinda>();
    for (const rinda of (rez.data || []) as ProfilaRinda[]) karte.set(rinda.id, rinda);
    return { karte, kolonnaEksiste };
  }

  private parveidotAdminRindu(u: User, prof: ProfilaRinda | null): AdminLietotajaRinda {
    const meta = (u.app_metadata || {}) as Record<string, unknown>;
    const metaLidz = typeof meta.premium_until === 'string' ? meta.premium_until : null;
    const { aktivs, lidz } = this.vaiPremiumAktivs(prof, metaLidz);
    return {
      id: u.id,
      epasts: (u.email || '').toLowerCase(),
      izveidots: u.created_at || null,
      premium: aktivs,
      derigsLidz: lidz,
      avots: typeof meta.premium_source === 'string' ? meta.premium_source : null,
    };
  }

  async atrastLietotajuPecEpasta(epasts: string): Promise<User | null> {
    const klients = this.iegutKlientu();
    if (!klients) throw new Error('Serveri nav iestatits SUPABASE_SERVICE_ROLE_KEY.');
    const merkis = epasts.trim().toLowerCase();
    const visi = await this.ieladetVisusAuthLietotajus(klients);
    return visi.find((u) => (u.email || '').trim().toLowerCase() === merkis) || null;
  }

  async pieskirtPremium(epasts: string, menesi: number, pieskirejs: string): Promise<{ epasts: string; derigsLidz: string }> {
    const klients = this.iegutKlientu();
    if (!klients) throw new Error('Serveri nav iestatits SUPABASE_SERVICE_ROLE_KEY.');
    const lietotajs = await this.atrastLietotajuPecEpasta(epasts);
    if (!lietotajs) throw new Error(`Lietotajs ar e-pastu ${epasts} vel nav registrejies.`);
    const esoshais = await this.nolasitProfilu(lietotajs.id);
    const meta = (lietotajs.app_metadata || {}) as Record<string, unknown>;
    const tagad = new Date();
    const esoshaisLidz = esoshais?.premium_lidz || (typeof meta.premium_until === 'string' ? meta.premium_until : null);
    const esoshaisMs = esoshaisLidz ? Date.parse(esoshaisLidz) : NaN;
    const sakums = esoshais?.premium && !Number.isNaN(esoshaisMs) && esoshaisMs > tagad.getTime() ? new Date(esoshaisMs) : tagad;
    const derigsLidz = pievienotMenesusUtc(sakums, menesi).toISOString();
    await klients.auth.admin.updateUserById(lietotajs.id, {
      app_metadata: { ...meta, premium_until: derigsLidz, premium_source: 'admin_grant', premium_granted_by: pieskirejs },
    });
    await this.saglabatProfilaPremium(klients, lietotajs.id, true, derigsLidz);
    return { epasts: (lietotajs.email || epasts).toLowerCase(), derigsLidz };
  }

  async atceltPremium(epasts: string, atcelejs: string): Promise<{ epasts: string }> {
    const klients = this.iegutKlientu();
    if (!klients) throw new Error('Serveri nav iestatits SUPABASE_SERVICE_ROLE_KEY.');
    const lietotajs = await this.atrastLietotajuPecEpasta(epasts);
    if (!lietotajs) throw new Error(`Lietotajs ar e-pastu ${epasts} netika atrasts.`);
    const meta = (lietotajs.app_metadata || {}) as Record<string, unknown>;
    await klients.auth.admin.updateUserById(lietotajs.id, {
      app_metadata: { ...meta, premium_until: null, premium_source: null, premium_revoked_by: atcelejs },
    });
    await this.saglabatProfilaPremium(klients, lietotajs.id, false, null);
    return { epasts: (lietotajs.email || epasts).toLowerCase() };
  }

  private async saglabatProfilaPremium(
    klients: SupabaseClient,
    lietotajaId: string,
    premium: boolean,
    premiumLidz: string | null,
  ): Promise<void> {
    const { error } = await klients
      .from('profili')
      .upsert({ id: lietotajaId, premium, premium_lidz: premiumLidz }, { onConflict: 'id' });
    if (error && error.message.includes('premium_lidz')) {
      await klients.from('profili').upsert({ id: lietotajaId, premium }, { onConflict: 'id' });
    }
  }
}
