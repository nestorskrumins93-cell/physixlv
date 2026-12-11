import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { SIMULACIJU_DATI, type SimMeta } from './dati/simulacijas-dati.js';
import { STANDARTA_TEMAS_8 } from './dati/standarta-temas-8.js';
import { STANDARTA_TEMAS_9_12 } from './dati/standarta-temas-9-12.js';
import { TEMAS_PAMATI, TEMA_IDEALA_GAZE, type SolisSaturs, type TemasDati } from './dati/temas-dati.js';

const VISAS_TEMAS: TemasDati[] = [
  TEMAS_PAMATI,
  ...STANDARTA_TEMAS_8,
  ...STANDARTA_TEMAS_9_12,
  TEMA_IDEALA_GAZE,
].sort((a, b) => a.nr - b.nr);

export interface SolisPubliskais {
  indekss: number;
  nosaukums: string;
  blokets: boolean;
  saturs?: SolisSaturs;
}

@Injectable()
export class NodarbibasServiss {
  iegutTemuSarakstu(premium: boolean) {
    return VISAS_TEMAS.map((t) => ({
      id: t.id,
      nr: t.nr,
      ikona: t.ikona,
      nosaukums: t.nosaukums,
      klase: t.klase,
      sadala: t.sadala,
      apraksts: t.apraksts,
      soluSkaits: t.soli.length,
      brivieSoli: t.brivieSoli,
      pilnigiBriva: !t.brivieSoli || premium,
    }));
  }

  private vaiSolisBrivs(tema: TemasDati, indekss: number): boolean {
    return !tema.brivieSoli || tema.brivieSoli.includes(indekss);
  }

  iegutTemu(id: string, premium: boolean) {
    const tema = VISAS_TEMAS.find((t) => t.id === id);
    if (!tema) throw new NotFoundException('Tema netika atrasta.');
    const soli: SolisPubliskais[] = tema.soli.map((s, idx) => {
      const pieejams = premium || this.vaiSolisBrivs(tema, idx);
      return pieejams
        ? { indekss: idx, nosaukums: s.nosaukums, blokets: false, saturs: s }
        : { indekss: idx, nosaukums: s.nosaukums, blokets: true };
    });
    return {
      id: tema.id,
      nr: tema.nr,
      ikona: tema.ikona,
      nosaukums: tema.nosaukums,
      klase: tema.klase,
      sadala: tema.sadala,
      apraksts: tema.apraksts,
      brivieSoli: tema.brivieSoli,
      soli,
    };
  }

  iegutSoli(id: string, indekss: number, premium: boolean) {
    const tema = VISAS_TEMAS.find((t) => t.id === id);
    if (!tema || !tema.soli[indekss]) throw new NotFoundException('Solis netika atrasts.');
    if (!premium && !this.vaiSolisBrivs(tema, indekss)) {
      throw new ForbiddenException('Sis macibu solis pieejams ar Physix Pro abonementu.');
    }
    return { indekss, nosaukums: tema.soli[indekss].nosaukums, blokets: false, saturs: tema.soli[indekss] };
  }

  iegutSimulacijuSarakstu(premium: boolean) {
    return SIMULACIJU_DATI.map((s) => ({
      ...s,
      bloketa: !s.briva && !premium,
    }));
  }

  iegutSimulaciju(id: string, premium: boolean): SimMeta & { bloketa: boolean } {
    const normalizetsId = id === 'mainstrava' ? 'circuit' : id;
    const sim = SIMULACIJU_DATI.find((s) => s.id === normalizetsId);
    if (!sim) throw new NotFoundException('Simulacija netika atrasta.');
    if (!sim.briva && !premium) {
      throw new ForbiddenException('Si interaktiva simulacija pieejama ar Physix Pro abonementu.');
    }
    return { ...sim, bloketa: false };
  }
}
