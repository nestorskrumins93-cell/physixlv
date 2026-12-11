export interface MervienibuDaudzums {
  nosaukums: string;
  si: string;
  vienibas: Record<string, number>;
}

export interface FormulasMainigais {
  simbols: string;
  nosaukums: string;
  daudzums: string;
}

export interface FormulaApraksts {
  id: string;
  nosaukums: string;
  mainigie: Record<string, FormulasMainigais>;
  vienadojumi: Record<string, string>;
  paraugi: Record<string, string>;
  funkcijas: Record<string, (x: Record<string, number>) => number>;
  atslegas: Record<string, string[]>;
}

export interface IevadaLielums {
  vertiba: number;
  vieniba: string;
}

export type AprekinaRezultats =
  | { ok: false; kluda: string }
  | { ok: true; vertiba: number; vieniba: string; vertibaSI: number; vienibaSI: string; soli: string[] };

export interface IzvilktaisLielums {
  daudzums: string;
  vieniba: string;
  vertiba: number;
}

export interface AnalizesKandidats {
  formula: FormulaApraksts;
  mekletais: string;
  ievadi: Record<string, IevadaLielums>;
  punkti: number;
  sakrit: boolean;
}

export const LIELUMI: Record<string, MervienibuDaudzums> = {
  length: { nosaukums: 'Garums', si: 'm', vienibas: { m: 1, km: 1000, cm: 0.01, mm: 0.001 } },
  time: { nosaukums: 'Laiks', si: 's', vienibas: { s: 1, min: 60, h: 3600 } },
  mass: { nosaukums: 'Masa', si: 'kg', vienibas: { kg: 1, g: 0.001, t: 1000 } },
  speed: { nosaukums: 'Ātrums', si: 'm/s', vienibas: { 'm/s': 1, 'km/h': 1 / 3.6 } },
  accel: { nosaukums: 'Paātrinājums', si: 'm/s²', vienibas: { 'm/s²': 1 } },
  force: { nosaukums: 'Spēks', si: 'N', vienibas: { N: 1, kN: 1000 } },
  energy: { nosaukums: 'Enerģija / darbs', si: 'J', vienibas: { J: 1, kJ: 1000, MJ: 1e6 } },
  power: { nosaukums: 'Jauda', si: 'W', vienibas: { W: 1, kW: 1000 } },
  voltage: { nosaukums: 'Spriegums', si: 'V', vienibas: { V: 1, mV: 0.001, kV: 1000 } },
  current: { nosaukums: 'Strāva', si: 'A', vienibas: { A: 1, mA: 0.001 } },
  resistance: { nosaukums: 'Pretestība', si: 'Ω', vienibas: { Ω: 1, kΩ: 1000 } },
  density: { nosaukums: 'Blīvums', si: 'kg/m³', vienibas: { 'kg/m³': 1, 'g/cm³': 1000 } },
  volume: { nosaukums: 'Tilpums', si: 'm³', vienibas: { 'm³': 1, l: 0.001, 'cm³': 1e-6 } },
};

const M = (simbols: string, nosaukums: string, daudzums: string): FormulasMainigais => ({
  simbols,
  nosaukums,
  daudzums,
});

export const FORMULAS: FormulaApraksts[] = [
  {
    id: 'speed',
    nosaukums: 'Ātrums',
    mainigie: { v: M('v', 'ātrums', 'speed'), s: M('s', 'ceļš', 'length'), t: M('t', 'laiks', 'time') },
    vienadojumi: { v: 'v = s / t', s: 's = v · t', t: 't = s / v' },
    paraugi: { v: '{s} / {t}', s: '{v} · {t}', t: '{s} / {v}' },
    funkcijas: { v: (x) => x.s / x.t, s: (x) => x.v * x.t, t: (x) => x.s / x.v },
    atslegas: {
      v: ['atrum', 'cik atr', 'atrs'],
      s: ['cel', 'attalum', 'nobrauc', 'noiet', 'veiks', 'garum', 'cik talu', 'cik metr'],
      t: ['laik', 'cik ilgi', 'cik ilg', 'cik sekund', 'cik minut', 'cik stund'],
    },
  },
  {
    id: 'accel',
    nosaukums: 'Paātrinājums',
    mainigie: { a: M('a', 'paātrinājums', 'accel'), dv: M('Δv', 'ātruma izmaiņa', 'speed'), t: M('t', 'laiks', 'time') },
    vienadojumi: { a: 'a = Δv / t', dv: 'Δv = a · t', t: 't = Δv / a' },
    paraugi: { a: '{dv} / {t}', dv: '{a} · {t}', t: '{dv} / {a}' },
    funkcijas: { a: (x) => x.dv / x.t, dv: (x) => x.a * x.t, t: (x) => x.dv / x.a },
    atslegas: { a: ['paatr'], dv: ['izmain', 'pieaug', 'samazin'], t: ['laik', 'cik ilgi', 'cik ilg'] },
  },
  {
    id: 'force',
    nosaukums: 'Ņūtona 2. likums',
    mainigie: { F: M('F', 'spēks', 'force'), m: M('m', 'masa', 'mass'), a: M('a', 'paātrinājums', 'accel') },
    vienadojumi: { F: 'F = m · a', m: 'm = F / a', a: 'a = F / m' },
    paraugi: { F: '{m} · {a}', m: '{F} / {a}', a: '{F} / {m}' },
    funkcijas: { F: (x) => x.m * x.a, m: (x) => x.F / x.a, a: (x) => x.F / x.m },
    atslegas: {
      F: ['spek', 'cik stipr', 'cik niuton', 'cik nuton'],
      m: ['masa', 'masu', 'masas', 'masai', 'cik kg', 'cik smag'],
      a: ['paatr'],
    },
  },
  {
    id: 'work',
    nosaukums: 'Darbs',
    mainigie: { A: M('A', 'darbs', 'energy'), F: M('F', 'spēks', 'force'), s: M('s', 'ceļš', 'length') },
    vienadojumi: { A: 'A = F · s', F: 'F = A / s', s: 's = A / F' },
    paraugi: { A: '{F} · {s}', F: '{A} / {s}', s: '{A} / {F}' },
    funkcijas: { A: (x) => x.F * x.s, F: (x) => x.A / x.s, s: (x) => x.A / x.F },
    atslegas: { A: ['darb', 'cik dzoul'], F: ['spek'], s: ['cel', 'attalum', 'cik talu', 'parviet'] },
  },
  {
    id: 'power',
    nosaukums: 'Jauda',
    mainigie: { P: M('P', 'jauda', 'power'), A: M('A', 'darbs', 'energy'), t: M('t', 'laiks', 'time') },
    vienadojumi: { P: 'P = A / t', A: 'A = P · t', t: 't = A / P' },
    paraugi: { P: '{A} / {t}', A: '{P} · {t}', t: '{A} / {P}' },
    funkcijas: { P: (x) => x.A / x.t, A: (x) => x.P * x.t, t: (x) => x.A / x.P },
    atslegas: { P: ['jaud', 'cik vat', 'cik kilovat'], A: ['darb', 'energij'], t: ['laik', 'cik ilgi', 'cik ilg'] },
  },
  {
    id: 'ek',
    nosaukums: 'Kinētiskā enerģija',
    mainigie: { E: M('E', 'kinētiskā enerģija', 'energy'), m: M('m', 'masa', 'mass'), v: M('v', 'ātrums', 'speed') },
    vienadojumi: { E: 'E = m · v² / 2', m: 'm = 2E / v²', v: 'v = √(2E / m)' },
    paraugi: { E: '{m} · {v}² / 2', m: '2 · {E} / {v}²', v: '√(2 · {E} / {m})' },
    funkcijas: { E: (x) => (x.m * x.v * x.v) / 2, m: (x) => (2 * x.E) / (x.v * x.v), v: (x) => Math.sqrt((2 * x.E) / x.m) },
    atslegas: { E: ['energ', 'kinetisk'], m: ['masa', 'masu', 'masas', 'masai'], v: ['atrum', 'cik atr'] },
  },
  {
    id: 'density',
    nosaukums: 'Blīvums',
    mainigie: { rho: M('ρ', 'blīvums', 'density'), m: M('m', 'masa', 'mass'), V: M('V', 'tilpums', 'volume') },
    vienadojumi: { rho: 'ρ = m / V', m: 'm = ρ · V', V: 'V = m / ρ' },
    paraugi: { rho: '{m} / {V}', m: '{rho} · {V}', V: '{m} / {rho}' },
    funkcijas: { rho: (x) => x.m / x.V, m: (x) => x.rho * x.V, V: (x) => x.m / x.rho },
    atslegas: { rho: ['bliv'], m: ['masa', 'masu', 'masas', 'masai', 'cik sver'], V: ['tilpum', 'cik litr'] },
  },
  {
    id: 'ohm',
    nosaukums: 'Oma likums',
    mainigie: { I: M('I', 'strāva', 'current'), U: M('U', 'spriegums', 'voltage'), R: M('R', 'pretestība', 'resistance') },
    vienadojumi: { I: 'I = U / R', U: 'U = I · R', R: 'R = U / I' },
    paraugi: { I: '{U} / {R}', U: '{I} · {R}', R: '{U} / {I}' },
    funkcijas: { I: (x) => x.U / x.R, U: (x) => x.I * x.R, R: (x) => x.U / x.I },
    atslegas: { I: ['strav', 'cik amper'], U: ['spriegum', 'cik volt'], R: ['pretest', 'cik om'] },
  },
];

const FORMULU_KARTE = new Map(FORMULAS.map((f) => [f.id, f]));

export function formatetSkaitli(sk: number): string {
  if (!Number.isFinite(sk)) return '—';
  if (sk === 0) return '0';
  const a = Math.abs(sk);
  const t = a >= 1e7 || a < 1e-4 ? sk.toExponential(3).replace(/\.?0+e/, 'e') : String(parseFloat(sk.toPrecision(6)));
  return t.replace('.', ',');
}

export function parsetSkaitli(teksts: string): number {
  const tirits = String(teksts).trim().replace(/\s/g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(tirits) ? parseFloat(tirits) : NaN;
}

export function rekinat(
  fid: string,
  mekletais: string,
  ievadi: Record<string, IevadaLielums>,
  izejasVieniba?: string,
): AprekinaRezultats {
  const formula = FORMULU_KARTE.get(fid);
  if (!formula) return { ok: false, kluda: 'Formula nav atrasta.' };
  const si: Record<string, number> = {};

  for (const k of Object.keys(formula.mainigie)) {
    if (k === mekletais) continue;
    const v = ievadi[k];
    if (!v || !Number.isFinite(v.vertiba)) return { ok: false, kluda: `Ieraksti skaitli laukā „${formula.mainigie[k].nosaukums}”.` };
    if (k !== 'dv' && v.vertiba < 0) return { ok: false, kluda: `Lielums „${formula.mainigie[k].nosaukums}” nedrīkst būt negatīvs.` };
    si[k] = v.vertiba * LIELUMI[formula.mainigie[k].daudzums].vienibas[v.vieniba];
  }

  const rez = formula.funkcijas[mekletais](si);
  if (!Number.isFinite(rez)) return { ok: false, kluda: 'Aprēķins nav iespējams (dalīšana ar nulli vai sakne no negatīva skaitļa).' };

  const daudzums = formula.mainigie[mekletais].daudzums;
  const siV = LIELUMI[daudzums].si;
  const izeja = izejasVieniba || siV;
  const izejasVertiba = izeja === siV ? rez : rez / LIELUMI[daudzums].vienibas[izeja];
  return {
    ok: true,
    vertiba: izejasVertiba,
    vieniba: izeja,
    vertibaSI: rez,
    vienibaSI: siV,
    soli: izveidotSolus(formula, mekletais, ievadi, si, rez, izeja, izejasVertiba),
  };
}

function izveidotSolus(
  f: FormulaApraksts,
  mekletais: string,
  ievadi: Record<string, IevadaLielums>,
  si: Record<string, number>,
  rez: number,
  izeja: string,
  izejasVertiba: number,
): string[] {
  const m = f.mainigie[mekletais];
  const siV = LIELUMI[m.daudzums].si;
  const soli = [`Meklējam: ${m.nosaukums} (${m.simbols}).`, `Formula: ${f.vienadojumi[mekletais]}`];
  const parveidotie = Object.keys(si).filter((k) => ievadi[k].vieniba !== LIELUMI[f.mainigie[k].daudzums].si);
  if (parveidotie.length) {
    soli.push(
      'Pārrēķinām SI vienībās: ' +
        parveidotie
          .map((k) => `${f.mainigie[k].simbols} = ${formatetSkaitli(ievadi[k].vertiba)} ${ievadi[k].vieniba} = ${formatetSkaitli(si[k])} ${LIELUMI[f.mainigie[k].daudzums].si}`)
          .join('; ') +
        '.',
    );
  }
  const aizpildits = f.paraugi[mekletais].replace(/\{(\w+)\}/g, (_, k: string) => formatetSkaitli(si[k]));
  soli.push(`Ievietojam skaitļus: ${m.simbols} = ${aizpildits}`);
  soli.push(`Rezultāts: ${m.simbols} = ${formatetSkaitli(rez)} ${siV}`);
  if (izeja !== siV) soli.push(`Pārrēķinām: ${formatetSkaitli(izejasVertiba)} ${izeja}`);
  return soli;
}

const VIENIBU_KARTE: Record<string, [string, string]> = {
  'km/h': ['speed', 'km/h'], 'm/s': ['speed', 'm/s'],
  'm/s²': ['accel', 'm/s²'], 'm/s2': ['accel', 'm/s²'], 'm/s^2': ['accel', 'm/s²'],
  'kg/m³': ['density', 'kg/m³'], 'g/cm³': ['density', 'g/cm³'],
  kg: ['mass', 'kg'], g: ['mass', 'g'],
  kn: ['force', 'kN'], n: ['force', 'N'],
  kj: ['energy', 'kJ'], mj: ['energy', 'MJ'], j: ['energy', 'J'],
  kw: ['power', 'kW'], w: ['power', 'W'],
  kv: ['voltage', 'kV'], mv: ['voltage', 'mV'], v: ['voltage', 'V'],
  ma: ['current', 'mA'], a: ['current', 'A'],
  ω: ['resistance', 'Ω'], kω: ['resistance', 'kΩ'],
  km: ['length', 'km'], cm: ['length', 'cm'], mm: ['length', 'mm'], m: ['length', 'm'],
  min: ['time', 'min'], h: ['time', 'h'], s: ['time', 's'], l: ['volume', 'l'],
};

const VARDI_VIENIBAS: [RegExp, string][] = [
  [/^sekund|^sek$/, 's'], [/^minūt/, 'min'], [/^stund/, 'h'], [/^kilometr/, 'km'], [/^metr/, 'm'],
  [/^kilogram/, 'kg'], [/^gram/, 'g'], [/^ņūton/, 'n'], [/^džoul/, 'j'], [/^vat/, 'w'],
  [/^volt/, 'v'], [/^ampēr/, 'a'], [/^om/, 'ω'],
];

export function izvilkt(teksts: string): IzvilktaisLielums[] {
  const t = teksts.toLowerCase().replace(/(\d),(\d)/g, '$1.$2');
  const atrasti: IzvilktaisLielums[] = [];
  const re = /(-?\d+(?:\.\d+)?)\s*(km\/h|m\/s²|m\/s\^2|m\/s2|m\/s|kg\/m³|g\/cm³|kg|kn|kj|mj|kw|kv|mv|ma|kω|km|cm|mm|min|ω|n|j|w|v|a|g|h|s|m|l|[a-zāčēģīķļņšūž]+)(?![a-zāčēģīķļņšūž0-9²³\/])/g;
  let sakr = re.exec(t);
  while (sakr) {
    let v = sakr[2];
    if (!VIENIBU_KARTE[v]) {
      const vards = VARDI_VIENIBAS.find((x) => x[0].test(v));
      if (vards) v = vards[1];
    }
    if (VIENIBU_KARTE[v]) {
      const [daudzums, vieniba] = VIENIBU_KARTE[v];
      atrasti.push({ daudzums, vieniba, vertiba: parseFloat(sakr[1]) });
    }
    sakr = re.exec(t);
  }
  return atrasti;
}

export function notiritDiakritiku(x: string): string {
  return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ļ/g, 'l');
}

export function atslegasVardsSakrit(norm: string, atslega: string): boolean {
  const tirits = atslega.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${tirits}`).test(norm);
}

export function analizet(teksts: string): { izvilktie: IzvilktaisLielums[]; kandidati: AnalizesKandidats[] } | null {
  const izvilktie = izvilkt(teksts);
  if (izvilktie.length < 1) return null;
  const norm = notiritDiakritiku(teksts);
  const paDaudzumiem: Record<string, IzvilktaisLielums[]> = {};
  for (const e of izvilktie) (paDaudzumiem[e.daudzums] = paDaudzumiem[e.daudzums] || []).push(e);

  const kandidati: AnalizesKandidats[] = [];
  for (const formula of FORMULAS) {
    for (const u of Object.keys(formula.mainigie)) {
      const kand = parbauditKandidatu(formula, u, paDaudzumiem, izvilktie.length, norm);
      if (kand) kandidati.push(kand);
    }
  }
  kandidati.sort((a, b) => b.punkti - a.punkti);
  return { izvilktie, kandidati };
}

function parbauditKandidatu(
  formula: FormulaApraksts,
  u: string,
  paDaudzumiem: Record<string, IzvilktaisLielums[]>,
  kopejaisSkaits: number,
  norm: string,
): AnalizesKandidats | null {
  const parejie = Object.keys(formula.mainigie).filter((k) => k !== u);
  const izmantotie: Record<string, number> = {};
  const ievadi: Record<string, IevadaLielums> = {};
  for (const k of parejie) {
    const d = formula.mainigie[k].daudzums;
    izmantotie[d] = izmantotie[d] || 0;
    const e = paDaudzumiem[d]?.[izmantotie[d]];
    if (!e) return null;
    ievadi[k] = { vertiba: e.vertiba, vieniba: e.vieniba };
    izmantotie[d]++;
  }
  let punkti = (formula.atslegas[u] || []).some((k) => atslegasVardsSakrit(norm, k)) ? 10 : 0;
  punkti -= Math.max(0, kopejaisSkaits - parejie.length) * 2;
  return { formula, mekletais: u, ievadi, punkti, sakrit: punkti >= 8 };
}
