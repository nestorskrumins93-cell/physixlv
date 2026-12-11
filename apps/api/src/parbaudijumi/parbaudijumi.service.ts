import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import crypto from 'node:crypto';
import { FORMULU_JAUTAJUMI, PAMATU_JAUTAJUMI, type JautajumsDati } from './dati/jautajumi-dati.js';
import type { VienaAtbildeDto } from './dto/iesniegt-testu.dto.js';
import {
  atrastSkaitlaPadomu,
  formatetSkaitli,
  generetAprekinaUzdevumu,
  izveidotRng,
  jauktaTekstaAtbilde,
  jauktsMasivs,
  parsetSkaitli,
  publiskotJautajumu,
} from './parbaudijumi.paligi.js';

interface SaglabataSesija {
  grutiba: string;
  jautajumi: { dati: JautajumsDati; sajauktieVarianti: string[] }[];
  izveidots: number;
}

const APR_TIPI = ['atrums', 'speks', 'darbs', 'jauda', 'ek', 'oma'] as const;

@Injectable()
export class ParbaudijumiServiss {
  private readonly sesijas = new Map<string, SaglabataSesija>();

  saktTestu(grutiba: 'viegla' | 'videja' | 'gruta', premium: boolean) {
    if (grutiba !== 'viegla' && !premium) {
      throw new ForbiddenException('Videjie un grutie testi ir pieejami tikai ar Physix Pro.');
    }
    const jautajumi = this.izveletiesJautajumus(grutiba);
    const sesijasId = crypto.randomUUID();
    const sagatavotie = jautajumi.map((j) => ({
      dati: j,
      sajauktieVarianti: j.tips === 'izvele' ? jauktsMasivs(j.varianti) : [],
    }));
    this.saglabatSesiju(sesijasId, { grutiba, jautajumi: sagatavotie, izveidots: Date.now() });
    return {
      sesijasId,
      grutiba,
      jautajumi: sagatavotie.map((x) => publiskotJautajumu(x.dati, x.sajauktieVarianti)),
    };
  }

  private izveletiesJautajumus(grutiba: 'viegla' | 'videja' | 'gruta'): JautajumsDati[] {
    if (grutiba === 'viegla') return jauktsMasivs(PAMATU_JAUTAJUMI).slice(0, 8);
    if (grutiba === 'videja') {
      const f = jauktsMasivs(FORMULU_JAUTAJUMI).slice(0, 3);
      return [...f, generetAprekinaUzdevumu('skala', Math.random, 'm1'), generetAprekinaUzdevumu('merv', Math.random, 'm2')];
    }
    return jauktsMasivs([...APR_TIPI]).slice(0, 5).map((t, i) => generetAprekinaUzdevumu(t, Math.random, `g${i}`));
  }

  private saglabatSesiju(id: string, sesija: SaglabataSesija): void {
    if (this.sesijas.size >= 400) {
      const pirmais = this.sesijas.keys().next().value;
      if (pirmais) this.sesijas.delete(pirmais);
    }
    this.sesijas.set(id, sesija);
  }

  parbauditVienu(sesijasId: string, jautajumaId: string, atbilde: string) {
    const sesija = this.sesijas.get(sesijasId);
    if (!sesija) throw new NotFoundException('Testa sesija nav atrasta vai ir beigusies.');
    const ieraksts = sesija.jautajumi.find((x) => x.dati.id === jautajumaId);
    if (!ieraksts) throw new NotFoundException('Jautajums nav atrasts.');
    return this.novertetJautajumu(ieraksts.dati, atbilde);
  }

  iesniegtTestu(sesijasId: string, atbildes: VienaAtbildeDto[]) {
    const sesija = this.sesijas.get(sesijasId);
    if (!sesija) throw new NotFoundException('Testa sesija nav atrasta vai ir beigusies.');
    const karte = new Map(atbildes.map((a) => [a.jautajumaId, a.atbilde]));
    const rezultati = sesija.jautajumi.map(({ dati }) => ({
      jautajumaId: dati.id,
      jautajums: dati.jautajums,
      tema: dati.tema,
      ...this.novertetJautajumu(dati, karte.get(dati.id) || ''),
    }));
    const pareizi = rezultati.filter((r) => r.pareizi).length;
    this.sesijas.delete(sesijasId);
    return {
      grutiba: sesija.grutiba,
      pareizi,
      kopa: rezultati.length,
      procenti: rezultati.length ? Math.round((pareizi / rezultati.length) * 100) : 0,
      rezultati,
    };
  }

  private novertetJautajumu(j: JautajumsDati, dota: string) {
    if (j.tips === 'izvele') {
      const pareizaAtbilde = j.varianti[0];
      const pareizi = dota.trim() === pareizaAtbilde;
      return { pareizi, pareizaAtbilde, skaidrojums: j.skaidrojums, padoms: '' };
    }
    const sk = parsetSkaitli(dota);
    const pareizi = !Number.isNaN(sk) && Math.abs(sk - j.atbilde) <= Math.max(Math.abs(j.atbilde) * 0.01, 1e-9);
    return {
      pareizi,
      pareizaAtbilde: `${formatetSkaitli(j.atbilde)} ${j.vieniba}`,
      skaidrojums: j.skaidrojums,
      padoms: pareizi ? '' : atrastSkaitlaPadomu(j.atbilde, sk),
    };
  }

  iegutDienasUzdevumu(diena: string) {
    const u = this.uzbuvetDienasUzdevumu(diena);
    return { diena, jautajums: u.jautajums, vieniba: u.vieniba, tema: u.tema };
  }

  parbauditDienasUzdevumu(diena: string, atbilde: string) {
    const u = this.uzbuvetDienasUzdevumu(diena);
    return this.novertetJautajumu(u, atbilde);
  }

  private uzbuvetDienasUzdevumu(diena: string) {
    const r = izveidotRng(jauktaTekstaAtbilde(diena || '2026-01-01'));
    const tips = APR_TIPI[Math.floor(r() * APR_TIPI.length)];
    return generetAprekinaUzdevumu(tips, r, `diena:${diena}`);
  }
}
