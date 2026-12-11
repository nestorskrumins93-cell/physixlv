import { formatetSkaitli } from './aprekins';
import type { SimKrasas } from './simulaciju-dzinejs';

export type GazeBTips = 'o2' | 'n2' | 'co2';
export type FiksacijasRezims = 'none' | 'V' | 'T' | 'p';

export interface GazesVeids {
  atslega: string;
  formula: string;
  nosaukums: string;
  M: number;
  i: number;
  radiuss: number;
}

export interface GazesDalina {
  veids: 'A' | 'B';
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface GazesStavoklis {
  gazeB: GazeBTips;
  nuA: number;
  nuB: number;
  T: number;
  V: number;
  fiksacija: FiksacijasRezims;
  fiksetaisP: number;
  darbojas: boolean;
  siltumaZibsnis: number;
  suknisA: number;
  suknisB: number;
  virzulaZibsnis: number;
  sienasZibsnis: number;
  sitieniLaiks: number[];
  sitieniSekunde: number;
  simLaiks: number;
  velkVirzuli: boolean;
  virsVirzula: boolean;
  ieprAtrumsA: number;
  ieprAtrumsB: number;
  dalinas: GazesDalina[];
}

export const R_GAZE = 8.314;
export const BOLCMANA_K = 1.38e-23;
export const AVOGADRO = 6.022e23;
export const ATM_PA = 101325;
export const TRAUKA_AUGSTUMS = 10;
export const V_MIN = 1;
export const V_MAX = 200;
export const V_IEVAD_MAX = 10000;
export const T_MIN = 50;
export const T_MAX = 5000;
export const T_IEVAD_MAX = 50000;
export const NU_MAX = 100;
export const NU_IEVAD_MAX = 10000;

export const GAZE_A: GazesVeids = { atslega: 'he', formula: 'He', nosaukums: 'Hēlijs (He)', M: 0.004, i: 3, radiuss: 3.1 };
export const GAZES_B_OPCIJAS: Record<GazeBTips, GazesVeids> = {
  o2: { atslega: 'o2', formula: 'O₂', nosaukums: 'Skābeklis (O₂)', M: 0.032, i: 5, radiuss: 4.5 },
  n2: { atslega: 'n2', formula: 'N₂', nosaukums: 'Slāpeklis (N₂)', M: 0.028, i: 5, radiuss: 4.3 },
  co2: { atslega: 'co2', formula: 'CO₂', nosaukums: 'Ogļskābā gāze (CO₂)', M: 0.044, i: 6, radiuss: 5.0 },
};

const AUGSTIE: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

export const gSk = (x: number) => formatetSkaitli(Number(Number(x).toPrecision(5)));

export function zinatniskiGaze(x: number): string {
  if (!x || !Number.isFinite(x)) return '0';
  const pak = Math.floor(Math.log10(Math.abs(x)));
  const mant = x / Math.pow(10, pak);
  return `${formatetSkaitli(Number(mant.toPrecision(3)))}·10${String(pak).split('').map((c) => AUGSTIE[c] || c).join('')}`;
}

export function rmsFizikals(T: number, M: number): number {
  return Math.sqrt((3 * R_GAZE * T) / M);
}

export function vizAtrumaMerogs(T: number, M: number): number {
  return Math.max(0.6, Math.min(48, (rmsFizikals(T, M) / 483) * 5.6));
}

function gausaSkaitlis(): number {
  return Math.sqrt(-2 * Math.log(Math.max(1e-7, 1 - Math.random()))) * Math.cos(2 * Math.PI * Math.random());
}

export function izveidotDalinu(veids: 'A' | 'B', V: number, T: number, M: number): GazesDalina {
  const sigma = vizAtrumaMerogs(T, M) / Math.SQRT2;
  return {
    veids,
    x: (0.04 + 0.92 * Math.random()) * V,
    y: (0.04 + 0.92 * Math.random()) * TRAUKA_AUGSTUMS,
    vx: gausaSkaitlis() * sigma,
    vy: gausaSkaitlis() * sigma,
  };
}

export function vizDalinuSkaits(moli: number): number {
  return moli <= 0.001 ? 0 : Math.max(2, Math.min(120, Math.round(10 + Math.sqrt(moli) * 11)));
}

export function iegutCilindraIzkartojumu(w: number, h: number, V: number) {
  const x0 = 66;
  const y0 = 62;
  const maxW = Math.max(150, w - 122);
  const chH = h - 106;
  const skalaV = Math.max(V_MAX, Math.ceil(V / 50) * 50);
  const virzulisX = x0 + Math.max(24, (V / skalaV) * maxW);
  return { x0, y0, maxW, chH, virzulisX, skalaV };
}

export function pasreizejaisSpiediensKPa(st: GazesStavoklis): number {
  return ((st.nuA + st.nuB) * R_GAZE * st.T) / (st.V * 1e-3) / 1000;
}

export function sinhronizetDalinas(st: GazesStavoklis): void {
  const gB = GAZES_B_OPCIJAS[st.gazeB];
  const tA = vizDalinuSkaits(st.nuA);
  const tB = vizDalinuSkaits(st.nuB);
  const jA = vizAtrumaMerogs(st.T, GAZE_A.M);
  const jB = vizAtrumaMerogs(st.T, gB.M);
  const attA = st.ieprAtrumsA > 0 ? jA / st.ieprAtrumsA : 1;
  const attB = st.ieprAtrumsB > 0 ? jB / st.ieprAtrumsB : 1;

  const sA: GazesDalina[] = [];
  const sB: GazesDalina[] = [];
  for (const pt of st.dalinas) {
    pt.x = Math.min(pt.x, st.V);
    const k = pt.veids === 'A' ? attA : attB;
    pt.vx *= k;
    pt.vy *= k;
    if (pt.veids === 'A') sA.push(pt);
    else sB.push(pt);
  }
  while (sA.length < tA) sA.push(izveidotDalinu('A', st.V, st.T, GAZE_A.M));
  while (sB.length < tB) sB.push(izveidotDalinu('B', st.V, st.T, gB.M));
  sA.length = Math.min(sA.length, tA);
  sB.length = Math.min(sB.length, tB);
  st.dalinas = [...sA, ...sB];
  st.ieprAtrumsA = jA;
  st.ieprAtrumsB = jB;
}

export function solisGazesFizika(st: GazesStavoklis, dt: number): void {
  st.simLaiks += dt;
  st.virzulaZibsnis = Math.max(0, st.virzulaZibsnis - dt);
  st.sienasZibsnis = Math.max(0, st.sienasZibsnis - dt);
  st.suknisA = Math.max(0, st.suknisA - dt);
  st.suknisB = Math.max(0, st.suknisB - dt);
  st.siltumaZibsnis = st.siltumaZibsnis > 0 ? Math.max(0, st.siltumaZibsnis - dt) : Math.min(0, st.siltumaZibsnis + dt);

  let sitieni = 0;
  for (const pt of st.dalinas) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.x < 0) { pt.x = -pt.x; pt.vx = Math.abs(pt.vx); st.sienasZibsnis = 0.08; sitieni++; }
    if (pt.x > st.V) { pt.x = Math.max(0, 2 * st.V - pt.x); pt.vx = -Math.abs(pt.vx); st.virzulaZibsnis = 0.1; sitieni++; }
    if (pt.y < 0) { pt.y = -pt.y; pt.vy = Math.abs(pt.vy); sitieni++; }
    if (pt.y > TRAUKA_AUGSTUMS) { pt.y = Math.max(0, 2 * TRAUKA_AUGSTUMS - pt.y); pt.vy = -Math.abs(pt.vy); sitieni++; }
    pt.x = Math.min(Math.max(pt.x, 0), st.V);
    pt.y = Math.min(Math.max(pt.y, 0), TRAUKA_AUGSTUMS);
  }
  for (let h = 0; h < sitieni; h++) st.sitieniLaiks.push(st.simLaiks);
  const slieksnis = st.simLaiks - 1;
  while (st.sitieniLaiks.length && st.sitieniLaiks[0] < slieksnis) st.sitieniLaiks.shift();
  st.sitieniSekunde = st.sitieniLaiks.length;
}

function zimetTermometru(ctx: CanvasRenderingContext2D, st: GazesStavoklis, y0: number, chH: number, c: SimKrasas): void {
  const thX = 28;
  const thTop = y0 + 8;
  const thBot = y0 + chH - 22;
  const thH = thBot - thTop;
  const tNorm = Math.min(1, Math.max(0, (st.T - T_MIN) / (T_MAX - T_MIN)));
  ctx.strokeStyle = c.mala;
  ctx.lineWidth = 2;
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.beginPath();
  ctx.roundRect(thX - 6, thTop, 12, thH, 6);
  ctx.fill();
  ctx.stroke();

  const fillH = Math.max(6, tNorm * (thH - 4));
  ctx.fillStyle = st.T >= 1500 ? c.slikts : st.T >= 273 ? c.bridinajums : c.akcents;
  ctx.beginPath();
  ctx.roundRect(thX - 4, thBot - fillH, 8, fillH + 4, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(thX, thBot + 10, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = c.mala;
  ctx.stroke();

  ctx.fillStyle = c.teksts;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(st.T)} K`, thX, thTop - 8);
  if (st.fiksacija === 'T') {
    ctx.fillStyle = c.bridinajums;
    ctx.fillText('FIKSĒTS', thX, thTop - 21);
  }
}

function zimetManometru(ctx: CanvasRenderingContext2D, st: GazesStavoklis, x0: number, y0: number, pKPa: number, c: SimKrasas): void {
  const gx = x0 + 50;
  const gy = 29;
  const gRad = 21;
  ctx.strokeStyle = c.klusinats;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx, y0);
  ctx.lineTo(gx, gy + gRad);
  ctx.stroke();

  ctx.fillStyle = 'rgba(15, 18, 42, 0.45)';
  ctx.beginPath();
  ctx.arc(gx, gy, gRad, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = st.fiksacija === 'p' ? c.bridinajums : c.mala;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const gaugeMax = pKPa <= 500 ? 500 : Math.pow(10, Math.ceil(Math.log10(pKPa)));
  const trice = st.darbojas && st.sitieniSekunde > 0 ? Math.sin(st.simLaiks * 37) * 0.015 : 0;
  const ang = Math.PI * 0.75 + Math.min(1, Math.max(0, pKPa / gaugeMax + trice)) * Math.PI * 1.5;
  ctx.strokeStyle = pKPa > gaugeMax * 0.85 ? c.slikts : c.akcents;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx + Math.cos(ang) * (gRad - 5), gy + Math.sin(ang) * (gRad - 5));
  ctx.stroke();

  ctx.fillStyle = c.teksts;
  ctx.font = '700 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`p = ${gSk(pKPa)} kPa`, gx + gRad + 10, gy + 4);
  ctx.fillStyle = c.klusinats;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(st.fiksacija === 'p' ? `Fiksēts p · Sitieni: ${st.sitieniSekunde}/s` : `Sitieni: ${st.sitieniSekunde}/s`, gx + gRad + 10, gy + 19);
}

export function zimetGazeCilindru(ctx: CanvasRenderingContext2D, W: number, H: number, st: GazesStavoklis, c: SimKrasas): void {
  ctx.clearRect(0, 0, W, H);
  const { x0, y0, maxW, chH, virzulisX, skalaV } = iegutCilindraIzkartojumu(W, H, st.V);
  const platums = virzulisX - x0;
  const gB = GAZES_B_OPCIJAS[st.gazeB];
  const pKPa = pasreizejaisSpiediensKPa(st);

  zimetTermometru(ctx, st, y0, chH, c);
  zimetManometru(ctx, st, x0, y0, pKPa, c);

  const heatAlpha = Math.min(0.24, Math.max(0.03, 0.04 + (0.16 * (st.T - 100)) / 900));
  ctx.fillStyle = `rgba(143, 30, 174, ${heatAlpha.toFixed(3)})`;
  ctx.fillRect(x0, y0, platums, chH);

  ctx.strokeStyle = st.sienasZibsnis > 0 ? c.bridinajums : c.klusinats;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(virzulisX, y0);
  ctx.lineTo(x0, y0);
  ctx.lineTo(x0, y0 + chH);
  ctx.lineTo(virzulisX, y0 + chH);
  ctx.stroke();

  ctx.strokeStyle = c.mala;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(virzulisX, y0);
  ctx.lineTo(x0 + maxW, y0);
  ctx.lineTo(x0 + maxW, y0 + chH);
  ctx.lineTo(virzulisX, y0 + chH);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = c.klusinats;
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let vTick = 0; vTick <= skalaV; vTick += skalaV / 4) {
    const tx = x0 + (vTick / skalaV) * maxW;
    ctx.fillText(`${Math.round(vTick)} L`, tx, y0 + chH + 17);
  }

  zimetDalinas(ctx, st, x0, y0, platums / st.V, chH / TRAUKA_AUGSTUMS, gB.radiuss, c);
  zimetVirzuli(ctx, W, y0, chH, virzulisX, st, c);

  ctx.fillStyle = c.klusinats;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Kopā ν = ${formatetSkaitli(st.nuA + st.nuB)} mol · daļiņas: ${st.dalinas.length}`, x0, H - 8);
}

function zimetDalinas(
  ctx: CanvasRenderingContext2D,
  st: GazesStavoklis,
  x0: number,
  y0: number,
  sx: number,
  sy: number,
  radB: number,
  c: SimKrasas,
): void {
  ctx.fillStyle = c.akcents;
  ctx.beginPath();
  for (const pt of st.dalinas) {
    if (pt.veids !== 'A') continue;
    const px = x0 + pt.x * sx;
    const py = y0 + pt.y * sy;
    ctx.moveTo(px + GAZE_A.radiuss, py);
    ctx.arc(px, py, GAZE_A.radiuss, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = c.akcents2;
  ctx.beginPath();
  for (const pt of st.dalinas) {
    if (pt.veids !== 'B') continue;
    const px = x0 + pt.x * sx;
    const py = y0 + pt.y * sy;
    ctx.moveTo(px + radB, py);
    ctx.arc(px, py, radB, 0, Math.PI * 2);
  }
  ctx.fill();
}

function zimetVirzuli(
  ctx: CanvasRenderingContext2D,
  W: number,
  y0: number,
  chH: number,
  virzulisX: number,
  st: GazesStavoklis,
  c: SimKrasas,
): void {
  const fiks = st.fiksacija === 'V' || st.fiksacija === 'p';
  ctx.strokeStyle = st.velkVirzuli || st.virsVirzula ? c.akcents : st.virzulaZibsnis > 0 ? c.bridinajums : c.akcents2;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(virzulisX, y0 - 4);
  ctx.lineTo(virzulisX, y0 + chH + 4);
  ctx.stroke();

  const midY = y0 + chH / 2;
  ctx.strokeStyle = c.klusinats;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(virzulisX + 4, midY);
  ctx.lineTo(virzulisX + 30, midY);
  ctx.stroke();

  ctx.fillStyle = fiks ? c.klusinats : st.velkVirzuli || st.virsVirzula ? c.akcents : c.akcents2;
  ctx.beginPath();
  ctx.roundRect(virzulisX + 26, midY - 14, 14, 28, 4);
  ctx.fill();

  ctx.fillStyle = c.teksts;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`V = ${gSk(st.V)} L`, Math.min(W - 60, virzulisX + 8), midY - 20);
}

export function zimetAtrumuSadalijumu(ctx: CanvasRenderingContext2D, W: number, H: number, st: GazesStavoklis, c: SimKrasas): void {
  ctx.clearRect(0, 0, W, H);
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const plotW = Math.max(120, W - padL - padR);
  const plotH = H - padT - padB;
  const gB = GAZES_B_OPCIJAS[st.gazeB];
  const rmsA = rmsFizikals(st.T, GAZE_A.M);
  const rmsB = rmsFizikals(st.T, gB.M);
  const maxAtr = Math.max(1200, Math.ceil((Math.max(rmsA, rmsB) * 1.8) / 400) * 400);

  ctx.strokeStyle = c.mala;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();

  const paraugi = 80;
  const maxwell = (v: number, m: number) => {
    const a = m / (2 * BOLCMANA_K * st.T);
    return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v);
  };
  let maxPdf = 1e-6;
  const pA: number[] = [];
  const pB: number[] = [];
  for (let i = 0; i <= paraugi; i++) {
    const v = (i / paraugi) * maxAtr;
    const fA = st.nuA > 0 ? maxwell(v, GAZE_A.M / AVOGADRO) : 0;
    const fB = st.nuB > 0 ? maxwell(v, gB.M / AVOGADRO) : 0;
    pA.push(fA);
    pB.push(fB);
    maxPdf = Math.max(maxPdf, fA, fB);
  }
  const likne = (pts: number[], kr: string, rms: number, lbl: string) => {
    ctx.beginPath();
    for (let i = 0; i <= paraugi; i++) {
      const x = padL + (i / paraugi) * plotW;
      const y = padT + plotH - (pts[i] / maxPdf) * (plotH - 6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = kr;
    ctx.lineWidth = 2;
    ctx.stroke();
    const rx = padL + Math.min(1, rms / maxAtr) * plotW;
    ctx.fillStyle = kr;
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.textAlign = rx > padL + plotW - 60 ? 'right' : 'left';
    ctx.fillText(`${lbl}: ${Math.round(rms)} m/s`, rx + (rx > padL + plotW - 60 ? -4 : 4), padT + 12);
  };
  if (st.nuB > 0) likne(pB, c.akcents2, rmsB, gB.formula);
  if (st.nuA > 0) likne(pA, c.akcents, rmsA, 'He');
  ctx.fillStyle = c.klusinats;
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let k = 0; k <= 4; k++) ctx.fillText(`${Math.round((k / 4) * maxAtr)} m/s`, padL + (k / 4) * plotW, H - 6);
}
