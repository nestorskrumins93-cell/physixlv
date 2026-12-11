import type { JautajumsDati, SkaitlaJautajums } from './dati/jautajumi-dati.js';

export function izveidotRng(sekla: number): () => number {
  let a = sekla >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function jauktsMasivs<T>(masivs: T[], rng: () => number = Math.random): T[] {
  const kopija = masivs.slice();
  for (let i = kopija.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [kopija[i], kopija[j]] = [kopija[j], kopija[i]];
  }
  return kopija;
}

export function jauktaTekstaAtbilde(teksts: string): number {
  let h = 2166136261;
  for (let i = 0; i < teksts.length; i++) {
    h ^= teksts.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function parsetSkaitli(virkne: string): number {
  const tirita = String(virkne).trim().replace(/\s/g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(tirita) ? parseFloat(tirita) : NaN;
}

export function formatetSkaitli(x: number): string {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  return String(parseFloat(x.toPrecision(6))).replace('.', ',');
}

const ri = (r: () => number, min: number, max: number) => min + Math.floor(r() * (max - min + 1));

export function generetAprekinaUzdevumu(tips: string, r: () => number, id: string): SkaitlaJautajums {
  if (tips === 'atrums') {
    const v = ri(r, 2, 25);
    const t = ri(r, 2, 12);
    const s = v * t;
    return r() < 0.5
      ? { id, tips: 'skaitlis', jautajums: `Skolēns noskrien ${s} m ${t} s laikā ar nemainīgu ātrumu. Cik liels ir ātrums? (m/s)`, atbilde: v, vieniba: 'm/s', skaidrojums: `v = s / t = ${s} / ${t} = ${v} m/s`, tema: 'Aprēķini' }
      : { id, tips: 'skaitlis', jautajums: `Velosipēdists brauc ar ātrumu ${v} m/s ${t} s. Cik liels ceļš nobraukts? (m)`, atbilde: s, vieniba: 'm', skaidrojums: `s = v · t = ${v} · ${t} = ${s} m`, tema: 'Aprēķini' };
  }
  if (tips === 'speks') {
    const m = ri(r, 2, 20);
    const a = ri(r, 1, 9);
    return { id, tips: 'skaitlis', jautajums: `Ķermeņa masa ir ${m} kg, tā paātrinājums — ${a} m/s². Cik liels spēks darbojas? (N)`, atbilde: m * a, vieniba: 'N', skaidrojums: `F = m · a = ${m} · ${a} = ${m * a} N`, tema: 'Aprēķini' };
  }
  if (tips === 'darbs') {
    const f = ri(r, 5, 50);
    const s = ri(r, 2, 20);
    return { id, tips: 'skaitlis', jautajums: `Ķermeni ar spēku ${f} N pārvieto ${s} m garumā spēka virzienā. Cik liels darbs veikts? (J)`, atbilde: f * s, vieniba: 'J', skaidrojums: `A = F · s = ${f} · ${s} = ${f * s} J`, tema: 'Aprēķini' };
  }
  if (tips === 'jauda') {
    const p = ri(r, 20, 200);
    const t = ri(r, 2, 10);
    return { id, tips: 'skaitlis', jautajums: `Darbs ${p * t} J veikts ${t} s laikā. Cik liela ir jauda? (W)`, atbilde: p, vieniba: 'W', skaidrojums: `P = A / t = ${p * t} / ${t} = ${p} W`, tema: 'Aprēķini' };
  }
  if (tips === 'ek') {
    const v = ri(r, 2, 10);
    const m = 2 * ri(r, 1, 10);
    return { id, tips: 'skaitlis', jautajums: `Ķermeņa masa ir ${m} kg, ātrums — ${v} m/s. Cik liela ir kinētiskā enerģija? (J)`, atbilde: (m * v * v) / 2, vieniba: 'J', skaidrojums: `E = m · v² / 2 = ${(m * v * v) / 2} J`, tema: 'Aprēķini' };
  }
  if (tips === 'oma') {
    const res = ri(r, 2, 20);
    const strava = ri(r, 1, 6);
    return { id, tips: 'skaitlis', jautajums: `Spriegums vadītāja galos ir ${res * strava} V, pretestība — ${res} Ω. Cik liela ir strāva? (A)`, atbilde: strava, vieniba: 'A', skaidrojums: `I = U / R = ${res * strava} / ${res} = ${strava} A`, tema: 'Aprēķini' };
  }
  if (tips === 'skala') {
    const pari: [number, number][] = [[1, 10], [2, 10], [5, 10], [1, 5], [10, 20], [10, 100]];
    const [augst, n] = pari[ri(r, 0, pari.length - 1)];
    return { id, tips: 'skaitlis', jautajums: `Starp 0 un ${formatetSkaitli(augst)} cm uz lineāla ir ${n} iedaļas. Cik liela ir viena iedaļa? (cm)`, atbilde: augst / n, vieniba: 'cm', skaidrojums: `Iedaļas vērtība = ${formatetSkaitli(augst)} / ${n} = ${formatetSkaitli(augst / n)} cm`, tema: 'Mērījumi' };
  }
  const km = ri(r, 2, 9) / 2;
  return { id, tips: 'skaitlis', jautajums: `${formatetSkaitli(km)} km = ? m`, atbilde: km * 1000, vieniba: 'm', skaidrojums: `1 km = 1000 m, tātad ${formatetSkaitli(km * 1000)} m`, tema: 'Mērvienības' };
}

export function atrastSkaitlaPadomu(gaidita: number, dota: number): string {
  if (!Number.isFinite(dota) || gaidita === 0) return 'Ieraksti tikai skaitli (piem., 12,5).';
  const attieciba = dota / gaidita;
  if (Math.abs(attieciba - 1000) < 1 || Math.abs(attieciba - 0.001) < 1e-6) return 'Atbilde atšķiras 1000 reizes — pārbaudi mērvienības.';
  if (Math.abs(attieciba - 3.6) < 0.01 || Math.abs(attieciba - 1 / 3.6) < 0.01) return 'Pārbaudi km/h ↔ m/s pārrēķinu (3,6).';
  if (Math.abs(attieciba - 2) < 0.01 || Math.abs(attieciba - 0.5) < 0.01) return 'Atbilde atšķiras 2 reizes — pārbaudi dalīšanu ar 2.';
  return 'Pieraksti formulu, ievieto skaitļus un pārbaudi mērvienības.';
}

export function publiskotJautajumu(j: JautajumsDati, varianti: string[]) {
  if (j.tips === 'izvele') return { id: j.id, tips: j.tips, jautajums: j.jautajums, varianti, tema: j.tema };
  return { id: j.id, tips: j.tips, jautajums: j.jautajums, vieniba: j.vieniba, tema: j.tema };
}
