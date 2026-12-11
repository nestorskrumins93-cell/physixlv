import type { LietotajaStavoklis, SasniegumsApraksts } from './tipi';

export const GLABATUVES_ATSLEGA = 'fizikalv:v2';

export function izveidotNoklusejumu(): LietotajaStavoklis {
  return {
    vards: '',
    limenis: '8. klase',
    tema: 'dark',
    xp: 0,
    temasRedzetas: {},
    pabeigtas: [],
    apmekletas: [],
    pedejaTema: null,
    pedejaisSolis: 0,
    atrisinati: 0,
    serija: 0,
    labakaSerija: 0,
    pedejaDiena: '',
    xpVesture: {},
    vesture: [],
    atzimes: {},
    karogi: {},
    diena: {},
    sasniegumi: [],
    labakaisTests: 0,
    skolotajaLimenis: 2,
    fontaIzmers: 'md',
    augstsKontrasts: false,
    samazinataKustiba: false,
    platsLasijums: false,
  };
}

export function dienasAtslega(datums: Date = new Date()): string {
  const g = datums.getFullYear();
  const m = String(datums.getMonth() + 1).padStart(2, '0');
  const d = String(datums.getDate()).padStart(2, '0');
  return `${g}-${m}-${d}`;
}

export function ieladetStavokli(): LietotajaStavoklis {
  if (typeof window === 'undefined') return izveidotNoklusejumu();
  try {
    const neapstradats = window.localStorage.getItem(GLABATUVES_ATSLEGA);
    if (!neapstradats) return izveidotNoklusejumu();
    const nolasits = JSON.parse(neapstradats) as Record<string, unknown>;
    return migretStavokli(nolasits);
  } catch {
    return izveidotNoklusejumu();
  }
}

function migretStavokli(obj: Record<string, unknown>): LietotajaStavoklis {
  const baze = izveidotNoklusejumu();
  const izveletais: Partial<LietotajaStavoklis> = {
    vards: typeof obj.vards === 'string' ? obj.vards : typeof obj.name === 'string' ? obj.name : baze.vards,
    tema: obj.tema === 'light' || obj.theme === 'light' ? 'light' : 'dark',
    xp: typeof obj.xp === 'number' ? obj.xp : baze.xp,
    atrisinati: typeof obj.atrisinati === 'number' ? obj.atrisinati : typeof obj.solved === 'number' ? obj.solved : 0,
    serija: typeof obj.serija === 'number' ? obj.serija : typeof obj.streak === 'number' ? obj.streak : 0,
    labakaSerija: typeof obj.labakaSerija === 'number' ? obj.labakaSerija : typeof obj.bestStreak === 'number' ? obj.bestStreak : 0,
    pedejaDiena: typeof obj.pedejaDiena === 'string' ? obj.pedejaDiena : typeof obj.lastDay === 'string' ? obj.lastDay : '',
    labakaisTests: typeof obj.labakaisTests === 'number' ? obj.labakaisTests : typeof obj.bestTest === 'number' ? obj.bestTest : 0,
    pedejaTema: typeof obj.pedejaTema === 'string' ? obj.pedejaTema : typeof obj.lastTopic === 'string' ? obj.lastTopic : null,
    pedejaisSolis: typeof obj.pedejaisSolis === 'number' ? obj.pedejaisSolis : typeof obj.lastStep === 'number' ? obj.lastStep : 0,
    skolotajaLimenis: typeof obj.skolotajaLimenis === 'number' ? obj.skolotajaLimenis : typeof obj.tutorLevel === 'number' ? obj.tutorLevel : 2,
    pabeigtas: Array.isArray(obj.pabeigtas) ? obj.pabeigtas.filter((x): x is string => typeof x === 'string') : Array.isArray(obj.completed) ? obj.completed.filter((x): x is string => typeof x === 'string') : [],
    sasniegumi: Array.isArray(obj.sasniegumi) ? obj.sasniegumi.filter((x): x is string => typeof x === 'string') : Array.isArray(obj.ach) ? obj.ach.filter((x): x is string => typeof x === 'string') : [],
  };
  return {
    ...baze,
    ...izveletais,
    temasRedzetas: (obj.temasRedzetas ?? obj.lessonSeen ?? baze.temasRedzetas) as LietotajaStavoklis['temasRedzetas'],
    xpVesture: (obj.xpVesture ?? obj.xpLog ?? baze.xpVesture) as LietotajaStavoklis['xpVesture'],
    vesture: (obj.vesture ?? obj.history ?? baze.vesture) as LietotajaStavoklis['vesture'],
    atzimes: (obj.atzimes ?? obj.tags ?? baze.atzimes) as LietotajaStavoklis['atzimes'],
    karogi: (obj.karogi ?? obj.flags ?? baze.karogi) as LietotajaStavoklis['karogi'],
    diena: (obj.diena ?? obj.daily ?? baze.diena) as LietotajaStavoklis['diena'],
  };
}

export function saglabatStavokli(stavoklis: LietotajaStavoklis): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GLABATUVES_ATSLEGA, JSON.stringify(stavoklis));
  } catch {
    // Ignoret glabatuves limitus
  }
}

export function iegutLimeni(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

export function atjaunotDienu(st: LietotajaStavoklis): LietotajaStavoklis {
  const sodien = dienasAtslega();
  if (st.pedejaDiena === sodien) return st;
  const vakar = new Date();
  vakar.setDate(vakar.getDate() - 1);
  const serija = st.pedejaDiena === dienasAtslega(vakar) ? st.serija + 1 : 1;
  return {
    ...st,
    serija,
    pedejaDiena: sodien,
    labakaSerija: Math.max(st.labakaSerija, serija),
  };
}

export const SASNIEGUMI_SARAKSTS: SasniegumsApraksts[] = [
  { id: 'first', nosaukums: 'Pirmais solis', apraksts: 'Atver pirmo mācību soli.', parbaudit: (s) => Object.keys(s.temasRedzetas).length > 0 },
  { id: 'topic1', nosaukums: 'Fizikas pamati', apraksts: 'Pabeidz tēmu „Ko māca fizika?”.', parbaudit: (s) => s.pabeigtas.includes('ko-maca-fizika') },
  { id: 'sim3', nosaukums: 'Eksperimentētājs', apraksts: 'Izmēģini 3 simulācijas.', parbaudit: (s) => Object.keys(s.karogi).filter((k) => k.startsWith('sim:')).length >= 3 },
  { id: 'simall', nosaukums: 'Laboratorija', apraksts: 'Izmēģini visas 9 simulācijas.', parbaudit: (s) => Object.keys(s.karogi).filter((k) => k.startsWith('sim:')).length >= 9 },
  { id: 'calc', nosaukums: 'Skaitļotājs', apraksts: 'Izmanto aprēķinus simulācijās vai kalkulatorā.', parbaudit: (s) => Boolean(s.karogi.calc) || Object.keys(s.karogi).some((k) => k.startsWith('sim:')) },
  { id: 'solved5', nosaukums: 'Uzdevumu cienītājs', apraksts: 'Atrisini 5 uzdevumus.', parbaudit: (s) => s.atrisinati >= 5 },
  { id: 'solved25', nosaukums: 'Uzdevumu meistars', apraksts: 'Atrisini 25 uzdevumus.', parbaudit: (s) => s.atrisinati >= 25 },
  { id: 'perfect', nosaukums: 'Bez kļūdām', apraksts: 'Iegūsti 100% testā.', parbaudit: (s) => s.labakaisTests >= 100 },
  { id: 'streak3', nosaukums: '3 dienu sērija', apraksts: 'Mācies 3 dienas pēc kārtas.', parbaudit: (s) => s.labakaSerija >= 3 },
  { id: 'streak7', nosaukums: 'Nedēļas sērija', apraksts: 'Mācies 7 dienas pēc kārtas.', parbaudit: (s) => s.labakaSerija >= 7 },
  { id: 'daily', nosaukums: 'Dienas izaicinājums', apraksts: 'Atrisini dienas uzdevumu.', parbaudit: (s) => Object.keys(s.diena).length > 0 },
  { id: 'tutor', nosaukums: 'Jautātājs', apraksts: 'Uzdod jautājumu skolotājam.', parbaudit: (s) => Boolean(s.karogi.tutor) },
  { id: 'xp500', nosaukums: 'Zinātnieks', apraksts: 'Savāc 500 XP.', parbaudit: (s) => s.xp >= 500 },
];

export function saplustStavokli(lokalais: LietotajaStavoklis, makonis: Record<string, unknown>): LietotajaStavoklis {
  const m = migretStavokli(makonis);
  const pabeigtas = Array.from(new Set([...lokalais.pabeigtas, ...m.pabeigtas]));
  const sasniegumi = Array.from(new Set([...lokalais.sasniegumi, ...m.sasniegumi]));
  return {
    ...m,
    ...lokalais,
    vards: lokalais.vards || m.vards,
    xp: Math.max(lokalais.xp, m.xp),
    atrisinati: Math.max(lokalais.atrisinati, m.atrisinati),
    serija: Math.max(lokalais.serija, m.serija),
    labakaSerija: Math.max(lokalais.labakaSerija, m.labakaSerija),
    labakaisTests: Math.max(lokalais.labakaisTests, m.labakaisTests),
    pabeigtas,
    sasniegumi,
    karogi: { ...m.karogi, ...lokalais.karogi },
    diena: { ...m.diena, ...lokalais.diena },
    xpVesture: { ...m.xpVesture, ...lokalais.xpVesture },
    temasRedzetas: { ...m.temasRedzetas, ...lokalais.temasRedzetas },
  };
}
