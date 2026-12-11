import { formatetSkaitli } from './aprekins';

export interface SimParametrs {
  id: string;
  tips?: 'select' | 'number';
  nosaukums: string;
  vieniba: string;
  min?: number;
  max?: number;
  solis?: number;
  opcijas?: [string, string][];
  noklusejums: number | string;
}

export interface SimKrasas {
  teksts: string;
  klusinats: string;
  akcents: string;
  akcents2: string;
  labs: string;
  slikts: string;
  bridinajums: string;
  mala: string;
}

export interface SimStavoklis {
  t: number;
  pauze: number;
  s: number;
  v: number;
  th: number;
  w: number;
}

export type SimParamVertibas = Record<string, number | string>;
export type SimVienadojumaRinda = [string, string, string];

export interface KanvasSimulacija {
  id: string;
  statiska?: boolean;
  bezLaika?: boolean;
  parametri: SimParametrs[];
  atiestatit: (p: SimParamVertibas) => SimStavoklis;
  solis: (st: SimStavoklis, p: SimParamVertibas, dt: number) => void;
  vaiGaida?: (st: SimStavoklis, p: SimParamVertibas) => boolean;
  zimet: (ctx: CanvasRenderingContext2D, W: number, H: number, p: SimParamVertibas, st: SimStavoklis, k: SimKrasas) => void;
  lasit: (p: SimParamVertibas, st: SimStavoklis) => [string, string][];
  vienadojumi: (p: SimParamVertibas, st: SimStavoklis) => SimVienadojumaRinda[];
}

const PI = Math.PI;
const rad = (d: number) => (d * PI) / 180;
const deg = (r: number) => (r * 180) / PI;
const qfmt = (x: number) => formatetSkaitli(Number(Number(x).toPrecision(4)));
const sk = (p: SimParamVertibas, atslega: string, nokl = 0): number =>
  typeof p[atslega] === 'number' ? p[atslega] : nokl;

function linija(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  krasa: string,
  w = 1,
): void {
  ctx.strokeStyle = krasa;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function punkts(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, krasa: string): void {
  ctx.fillStyle = krasa;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, PI * 2);
  ctx.fill();
}

function teksts(
  ctx: CanvasRenderingContext2D,
  t: string,
  x: number,
  y: number,
  krasa: string,
  izmers = 12,
  izlidz: CanvasTextAlign = 'left',
): void {
  ctx.fillStyle = krasa;
  ctx.font = `${izmers}px system-ui, sans-serif`;
  ctx.textAlign = izlidz;
  ctx.fillText(t, x, y);
}

function bulta(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  krasa: string,
  w = 3,
): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  linija(ctx, x1, y1, x2, y2, krasa, w);
  ctx.fillStyle = krasa;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(a - 0.4), y2 - 10 * Math.sin(a - 0.4));
  ctx.lineTo(x2 - 10 * Math.cos(a + 0.4), y2 - 10 * Math.sin(a + 0.4));
  ctx.closePath();
  ctx.fill();
}

const tukssStavoklis = (): SimStavoklis => ({ t: 0, pauze: 0, s: 0, v: 0, th: 0, w: 0 });

const brivaKrisana: KanvasSimulacija = {
  id: 'freefall',
  parametri: [
    { id: 'h', nosaukums: 'Augstums', vieniba: 'm', min: 0.1, max: 100000, solis: 1, noklusejums: 45 },
    { id: 'g', nosaukums: 'Brīvās krišanas paātrinājums g', vieniba: 'm/s²', min: 0.1, max: 1000, solis: 0.01, noklusejums: 9.81 },
  ],
  atiestatit: tukssStavoklis,
  solis(st, p, dt) {
    const T = Math.sqrt((2 * sk(p, 'h', 45)) / sk(p, 'g', 9.81));
    if (st.pauze > 0) {
      st.pauze -= dt;
      if (st.pauze <= 0) st.t = 0;
      return;
    }
    st.t += dt;
    if (st.t >= T) {
      st.t = T;
      st.pauze = 1.4;
    }
  },
  zimet(ctx, W, H, p, st, k) {
    const h = sk(p, 'h', 45);
    const g = sk(p, 'g', 9.81);
    const gy = H - 30;
    const sc = (gy - 50) / h;
    const x = W * 0.35;
    const T = Math.sqrt((2 * h) / g);
    linija(ctx, 0, gy, W, gy, k.mala, 2);
    zimetAugstumaSkalu(ctx, W, gy, h, sc, k);
    zimetKrisanasPedas(ctx, x, gy, h, g, sc, Math.max(0.2, T / 40), st.t, k);
    const yh = Math.max(0, h - 0.5 * g * st.t * st.t);
    const y = gy - 10 - yh * sc;
    punkts(ctx, x, y, 10, k.akcents);
    const v = g * st.t;
    if (v > 0.3) bulta(ctx, x + 24, y, x + 24, y + Math.min(90, v * 3), k.bridinajums);
  },
  lasit(p, st) {
    const h = sk(p, 'h', 45);
    const g = sk(p, 'g', 9.81);
    const T = Math.sqrt((2 * h) / g);
    return [
      ['Krišanas laiks', `${formatetSkaitli(T)} s`],
      ['Ātrums zemē', `${formatetSkaitli(g * T)} m/s`],
      ['Augstums tagad', `${formatetSkaitli(Math.max(0, h - 0.5 * g * st.t * st.t))} m`],
      ['Ātrums tagad', `${formatetSkaitli(g * st.t)} m/s`],
    ];
  },
  vienadojumi(p, st) {
    const h = sk(p, 'h', 45);
    const g = sk(p, 'g', 9.81);
    const T = Math.sqrt((2 * h) / g);
    return [
      ['Krišanas laiks', 't = √(2·h / g)', `t = √(2·${qfmt(h)} / ${qfmt(g)}) = ${qfmt(T)} s`],
      ['Ātrums zemē', 'v = g·t', `v = ${qfmt(g)} · ${qfmt(T)} = ${qfmt(g * T)} m/s`],
      ['Nokrītošais ceļš tagad', 's = g·t² / 2', `s = ${qfmt(g)} · ${qfmt(st.t)}² / 2 = ${qfmt((g * st.t * st.t) / 2)} m`],
    ];
  },
};

function zimetAugstumaSkalu(
  ctx: CanvasRenderingContext2D,
  W: number,
  gy: number,
  h: number,
  sc: number,
  k: SimKrasas,
): void {
  const raw = h / 5 || 1;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const solis = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  for (let m = 0; m <= h + solis * 1e-6; m += solis) {
    const y = gy - 10 - m * sc;
    linija(ctx, W - 78, y, W - 60, y, k.klusinats, 1);
    teksts(ctx, `${qfmt(m)} m`, W - 54, y + 4, k.klusinats);
  }
}

function zimetKrisanasPedas(
  ctx: CanvasRenderingContext2D,
  x: number,
  gy: number,
  h: number,
  g: number,
  sc: number,
  dtDot: number,
  t: number,
  k: SimKrasas,
): void {
  ctx.fillStyle = k.klusinats;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  for (let tk = 0; tk <= t; tk += dtDot) {
    const py = gy - 10 - Math.max(0, h - 0.5 * g * tk * tk) * sc;
    ctx.moveTo(x + 3, py);
    ctx.arc(x, py, 3, 0, PI * 2);
  }
  ctx.fill();
  ctx.globalAlpha = 1;
}

const kustiba: KanvasSimulacija = {
  id: 'motion',
  parametri: [
    {
      id: 'rezims',
      tips: 'select',
      nosaukums: 'Kustības veids',
      vieniba: '',
      opcijas: [
        ['salidzinat', 'Salīdzināt abas (a = 0 pret a > 0)'],
        ['vienmeriga', 'Vienmērīga kustība (a = 0)'],
        ['paatrinata', 'Paātrināta kustība (a > 0)'],
      ],
      noklusejums: 'salidzinat',
    },
    { id: 'v', nosaukums: 'Sākuma ātrums v₀', vieniba: 'm/s', min: 0, max: 100000, solis: 1, noklusejums: 10 },
    { id: 'a', nosaukums: 'Paātrinājums a', vieniba: 'm/s²', min: 0, max: 10000, solis: 0.5, noklusejums: 2 },
  ],
  atiestatit: tukssStavoklis,
  solis(st, _p, dt) {
    st.t = Math.min(3600, st.t + dt);
  },
  vaiGaida: (st) => st.t >= 3600,
  zimet(ctx, W, H, p, st, k) {
    const rez = String(p.rezims || 'salidzinat');
    const v0 = sk(p, 'v', 10);
    const aEff = rez === 'vienmeriga' ? 0 : sk(p, 'a', 2);
    const tSpan = st.t > 20 ? Math.ceil(st.t / 20) * 20 : 20;
    const sMax = Math.max(1, v0 * tSpan + 0.5 * aEff * tSpan * tSpan);
    const vMax = Math.max(1, v0 + aEff * tSpan);
    zimetKustibasGrafikus(ctx, W, rez, v0, aEff, st.t, tSpan, sMax, vMax, k);
    zimetKustibasAuto(ctx, W, H, rez, v0, aEff, st.t, sMax, k);
  },
  lasit(p, st) {
    const rez = String(p.rezims || 'salidzinat');
    const v0 = sk(p, 'v', 10);
    const aEff = rez === 'vienmeriga' ? 0 : sk(p, 'a', 2);
    const s1 = v0 * st.t;
    const v2 = v0 + aEff * st.t;
    const s2 = v0 * st.t + 0.5 * aEff * st.t * st.t;
    if (rez === 'vienmeriga') return [['Laiks t', `${formatetSkaitli(st.t)} s`], ['Ātrums v', `${formatetSkaitli(v0)} m/s`], ['Ceļš s = v₀·t', `${formatetSkaitli(s1)} m`]];
    if (rez === 'paatrinata') return [['Laiks t', `${formatetSkaitli(st.t)} s`], ['Ātrums v(t)', `${formatetSkaitli(v2)} m/s`], ['Paātrinājums a', `${formatetSkaitli(aEff)} m/s²`], ['Ceļš s(t)', `${formatetSkaitli(s2)} m`]];
    return [['Vienmērīgi: s₁', `${formatetSkaitli(s1)} m (${formatetSkaitli(v0)} m/s)`], ['Paātrināti: s₂', `${formatetSkaitli(s2)} m (${formatetSkaitli(v2)} m/s)`], ['Starpība Δs', `${formatetSkaitli(s2 - s1)} m`], ['Laiks t', `${formatetSkaitli(st.t)} s`]];
  },
  vienadojumi(p, st) {
    const rez = String(p.rezims || 'salidzinat');
    const v0 = sk(p, 'v', 10);
    const aEff = rez === 'vienmeriga' ? 0 : sk(p, 'a', 2);
    const s1 = v0 * st.t;
    const s2 = v0 * st.t + 0.5 * aEff * st.t * st.t;
    if (rez === 'vienmeriga') return [['Ceļš (vienmērīga kustība)', 's = v₀·t', `s = ${qfmt(v0)} · ${qfmt(st.t)} = ${qfmt(s1)} m`]];
    return [
      ['Ātrums paātrinātā kustībā', 'v = v₀ + a·t', `v = ${qfmt(v0)} + ${qfmt(aEff)} · ${qfmt(st.t)} = ${qfmt(v0 + aEff * st.t)} m/s`],
      ['Ceļš paātrinātā kustībā', 's = v₀·t + a·t² / 2', `s = ${qfmt(v0)}·${qfmt(st.t)} + ${qfmt(aEff)}·${qfmt(st.t)}² / 2 = ${qfmt(s2)} m`],
    ];
  },
};

function zimetKustibasGrafikus(
  ctx: CanvasRenderingContext2D,
  W: number,
  rez: string,
  v0: number,
  aEff: number,
  t: number,
  tSpan: number,
  sMax: number,
  vMax: number,
  k: SimKrasas,
): void {
  const padL = 38;
  const gap = W < 440 ? 28 : 42;
  const gw = Math.max(85, (W - padL - 14 - gap) / 2);
  const gy0 = 122;
  const gh = 92;
  const gx2 = padL + gw + gap;
  const frac = Math.min(1, t / tSpan);

  linija(ctx, padL, gy0, padL + gw, gy0, k.klusinats, 1);
  linija(ctx, padL, gy0, padL, gy0 - gh, k.klusinats, 1);
  teksts(ctx, 's (m)', padL - 4, gy0 - gh - 8, k.klusinats, 11);
  teksts(ctx, `${tSpan} s`, padL + gw - 16, gy0 + 13, k.klusinats, 10);

  linija(ctx, gx2, gy0, gx2 + gw, gy0, k.klusinats, 1);
  linija(ctx, gx2, gy0, gx2, gy0 - gh, k.klusinats, 1);
  teksts(ctx, 'v (m/s)', gx2 - 4, gy0 - gh - 8, k.klusinats, 11);
  teksts(ctx, `${tSpan} s`, gx2 + gw - 16, gy0 + 13, k.klusinats, 10);

  if (rez === 'salidzinat' || rez === 'vienmeriga') {
    linija(ctx, padL, gy0, padL + gw, gy0 - ((v0 * tSpan) / sMax) * gh, k.akcents, 2.2);
    punkts(ctx, padL + gw * frac, gy0 - ((v0 * t) / sMax) * gh, 5, k.akcents);
    const py = gy0 - (v0 / vMax) * gh;
    linija(ctx, gx2, py, gx2 + gw, py, k.akcents, 2.2);
    punkts(ctx, gx2 + gw * frac, py, 5, k.akcents);
  }
  if (rez === 'salidzinat' || rez === 'paatrinata') {
    ctx.strokeStyle = k.akcents2;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const ti = (tSpan * i) / 28;
      const py = gy0 - ((v0 * ti + 0.5 * aEff * ti * ti) / sMax) * gh;
      if (i === 0) ctx.moveTo(padL, py);
      else ctx.lineTo(padL + (gw * i) / 28, py);
    }
    ctx.stroke();
    punkts(ctx, padL + gw * frac, gy0 - ((v0 * t + 0.5 * aEff * t * t) / sMax) * gh, 5, k.bridinajums);
    linija(ctx, gx2, gy0 - (v0 / vMax) * gh, gx2 + gw, gy0 - ((v0 + aEff * tSpan) / vMax) * gh, k.akcents2, 2.4);
    punkts(ctx, gx2 + gw * frac, gy0 - ((v0 + aEff * t) / vMax) * gh, 5, k.bridinajums);
  }
  if (rez === 'salidzinat') {
    teksts(ctx, '— Vienmērīga (a=0)', padL + 36, 16, k.akcents, 10);
    teksts(ctx, '— Paātrināta', gx2 + 46, 16, k.akcents2, 10);
  }
}

function zimetKustibasAuto(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  rez: string,
  v0: number,
  aEff: number,
  t: number,
  sMax: number,
  k: SimKrasas,
): void {
  const ry = H - 38;
  const x0 = 38;
  const rw = Math.max(120, W - 76);
  linija(ctx, x0, ry + 14, x0 + rw, ry + 14, k.mala, 3);
  const auto = (sxPos: number, yB: number, kr: string, paatr: boolean) => {
    const cx = x0 + rw * Math.min(1, Math.max(0, sxPos / sMax));
    ctx.fillStyle = kr;
    ctx.fillRect(cx - 18, yB - 14, 36, 12);
    ctx.fillRect(cx - 10, yB - 23, 20, 9);
    punkts(ctx, cx - 10, yB - 2, 4, k.teksts);
    punkts(ctx, cx + 10, yB - 2, 4, k.teksts);
    if (paatr && aEff > 0) bulta(ctx, cx + 20, yB - 10, cx + 38, yB - 10, k.bridinajums, 2);
  };
  const s1 = v0 * t;
  const s2 = v0 * t + 0.5 * aEff * t * t;
  if (rez === 'salidzinat') {
    auto(s1, ry - 26, k.akcents, false);
    auto(s2, ry + 10, k.akcents2, true);
  } else if (rez === 'vienmeriga') auto(s1, ry + 10, k.akcents, false);
  else auto(s2, ry + 10, k.akcents2, true);
}

const njutonaLikumi: KanvasSimulacija = {
  id: 'newton',
  parametri: [
    { id: 'F', nosaukums: 'Vilcēja spēks F', vieniba: 'N', min: 0, max: 1000000, solis: 1, noklusejums: 20 },
    { id: 'Fb', nosaukums: 'Berzes spēks', vieniba: 'N', min: 0, max: 1000000, solis: 1, noklusejums: 6 },
    { id: 'm', nosaukums: 'Masa m', vieniba: 'kg', min: 0.1, max: 100000, solis: 1, noklusejums: 4 },
  ],
  atiestatit: tukssStavoklis,
  solis(st, _p, dt) {
    st.t = Math.min(3600, st.t + dt);
  },
  vaiGaida: (st, p) => st.t >= 3600 || sk(p, 'F') <= sk(p, 'Fb'),
  zimet(ctx, W, H, p, st, k) {
    const F = sk(p, 'F', 20);
    const Fb = sk(p, 'Fb', 6);
    const m = sk(p, 'm', 4);
    const a = Math.max(0, F - Fb) / m;
    const x = 0.5 * a * st.t * st.t;
    const gy = H - 80;
    const bw = Math.min(110, 42 + Math.log10(Math.max(1, m)) * 24);
    const bh = Math.min(82, 42 + Math.log10(Math.max(1, m)) * 14);
    linija(ctx, 20, gy, W - 20, gy, k.mala, 3);
    const bx = 95 + (Math.min(x, Math.max(30, a * 6)) / Math.max(30, a * 6)) * Math.max(40, W - 270 - bw);
    ctx.fillStyle = k.akcents2;
    ctx.fillRect(bx, gy - bh, bw, bh);
    teksts(ctx, `${qfmt(m)} kg`, bx + bw / 2, gy - bh / 2 + 4, '#fff', 13, 'center');
    const fMax = Math.max(F, Fb, 1);
    bulta(ctx, bx + bw, gy - bh / 2, bx + bw + (F > 0 ? 18 + Math.min(110, (F / fMax) * 90) : 12), gy - bh / 2, k.labs);
    teksts(ctx, `F = ${qfmt(F)} N`, bx + bw + 10, gy - bh / 2 - 12, k.labs, 12);
    if (Fb > 0) {
      bulta(ctx, bx, gy - 10, bx - (18 + Math.min(80, (Fb / fMax) * 70)), gy - 10, k.slikts);
      teksts(ctx, `Fb = ${qfmt(Fb)} N`, bx - 10, gy + 20, k.slikts, 12, 'right');
    }
    if (a === 0) teksts(ctx, 'Vilcēja spēks nepārsniedz berzi — ķermenis stāv', W / 2, 40, k.bridinajums, 13, 'center');
  },
  lasit(p, st) {
    const Fr = Math.max(0, sk(p, 'F', 20) - sk(p, 'Fb', 6));
    const a = Fr / sk(p, 'm', 4);
    return [
      ['Rezultējošais spēks', `${formatetSkaitli(Fr)} N`],
      ['Paātrinājums a', `${formatetSkaitli(a)} m/s²`],
      ['Ātrums tagad', `${formatetSkaitli(a * st.t)} m/s`],
      ['Ceļš', `${formatetSkaitli(0.5 * a * st.t * st.t)} m`],
    ];
  },
  vienadojumi(p, st) {
    const F = sk(p, 'F', 20);
    const Fb = sk(p, 'Fb', 6);
    const m = sk(p, 'm', 4);
    const Fr = Math.max(0, F - Fb);
    const a = Fr / m;
    return [
      ['Rezultējošais spēks', 'Frez = F − Fb', `Frez = ${qfmt(F)} − ${qfmt(Fb)} = ${qfmt(Fr)} N`],
      ['Paātrinājums', 'a = Frez / m', `a = ${qfmt(Fr)} / ${qfmt(m)} = ${qfmt(a)} m/s²`],
      ['Ceļš tagad', 's = a·t² / 2', `s = ${qfmt(a)} · ${qfmt(st.t)}² / 2 = ${qfmt((a * st.t * st.t) / 2)} m`],
    ];
  },
};

const slipaPlaknePaatrinajums = (p: SimParamVertibas) => {
  const th = rad(sk(p, 'ang', 30));
  return Math.max(0, 9.81 * (Math.sin(th) - sk(p, 'mu', 0.2) * Math.cos(th)));
};

const slipaPlakne: KanvasSimulacija = {
  id: 'incline',
  parametri: [
    { id: 'ang', nosaukums: 'Leņķis α', vieniba: '°', min: 0, max: 89, solis: 1, noklusejums: 30 },
    { id: 'mu', nosaukums: 'Berzes koeficients μ', vieniba: '', min: 0, max: 5, solis: 0.01, noklusejums: 0.2 },
  ],
  atiestatit: tukssStavoklis,
  solis(st, p, dt) {
    if (st.pauze > 0) {
      st.pauze -= dt;
      if (st.pauze <= 0) {
        st.s = 0;
        st.v = 0;
      }
      return;
    }
    st.v += slipaPlaknePaatrinajums(p) * dt;
    st.s += st.v * dt;
    if (st.s >= 5) {
      st.s = 5;
      st.pauze = 1;
    }
  },
  vaiGaida: (_st, p) => slipaPlaknePaatrinajums(p) === 0,
  zimet(ctx, W, H, p, st, k) {
    const ang = sk(p, 'ang', 30);
    const th = Math.max(0.02, rad(ang));
    const Lpx = Math.min((W - 120) / Math.cos(th), (H - 90) / Math.sin(th));
    const Bx = W - 50;
    const By = H - 40;
    const Ax = Bx - Lpx * Math.cos(th);
    const Ay = By - Lpx * Math.sin(th);
    ctx.fillStyle = 'rgba(139,92,246,.18)';
    ctx.beginPath();
    ctx.moveTo(Ax, Ay);
    ctx.lineTo(Bx, By);
    ctx.lineTo(Ax, By);
    ctx.closePath();
    ctx.fill();
    linija(ctx, Ax, Ay, Bx, By, k.akcents2, 3);
    linija(ctx, Ax, By, Bx, By, k.mala, 2);
    teksts(ctx, `α = ${ang}°`, Bx - 90, By - 8, k.teksts, 13);
    const d = 34 + (st.s * (Lpx - 70)) / 5;
    ctx.save();
    ctx.translate(Ax + d * Math.cos(th), Ay + d * Math.sin(th));
    ctx.rotate(th);
    ctx.fillStyle = k.akcents;
    ctx.fillRect(-20, -26, 40, 26);
    ctx.restore();
    if (slipaPlaknePaatrinajums(p) === 0) teksts(ctx, 'Berze notur kluci — tas nekustas', W / 2, 30, k.bridinajums, 14, 'center');
  },
  lasit(p, st) {
    const a = slipaPlaknePaatrinajums(p);
    return [['Paātrinājums', `${formatetSkaitli(a)} m/s²`], ['Stāvoklis', a > 0 ? 'slīd' : 'stāv'], ['Ātrums', `${formatetSkaitli(st.v)} m/s`], ['Nogrieztais ceļš', `${formatetSkaitli(st.s)} m`]];
  },
  vienadojumi(p) {
    const ang = sk(p, 'ang', 30);
    const mu = sk(p, 'mu', 0.2);
    const th = rad(ang);
    const raw = 9.81 * (Math.sin(th) - mu * Math.cos(th));
    return [
      ['Paātrinājums', 'a = g·(sin α − μ·cos α)', `a = 9,81 · (sin ${ang}° − ${qfmt(mu)} · cos ${ang}°) = ${qfmt(raw)} m/s²`],
      ['Vai klucis slīdēs?', 'slīd, ja tg α > μ', `tg ${ang}° = ${qfmt(Math.tan(th))}${Math.tan(th) > mu ? ' > ' : ' ≤ '}${qfmt(mu)}`],
    ];
  },
};

const svarsts: KanvasSimulacija = {
  id: 'pendulum',
  parametri: [
    { id: 'L', nosaukums: 'Auklas garums L', vieniba: 'm', min: 0.1, max: 10000, solis: 0.05, noklusejums: 1.5 },
    { id: 'g', nosaukums: 'Gravitācija g', vieniba: 'm/s²', min: 0.1, max: 1000, solis: 0.01, noklusejums: 9.81 },
    { id: 'a0', nosaukums: 'Sākuma leņķis', vieniba: '°', min: 1, max: 89, solis: 1, noklusejums: 30 },
  ],
  atiestatit: (p) => ({ ...tukssStavoklis(), th: rad(sk(p, 'a0', 30)) }),
  solis(st, p, dt) {
    const L = sk(p, 'L', 1.5);
    const g = sk(p, 'g', 9.81);
    const n = Math.max(8, Math.min(200, Math.ceil(dt * Math.sqrt(g / L) * 20)));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      st.w += (-g / L) * Math.sin(st.th) * h;
      st.th += st.w * h;
    }
    st.t += dt;
  },
  zimet(ctx, W, H, p, st, k) {
    const px = W / 2;
    const py = 30;
    const L = sk(p, 'L', 1.5);
    const len = Math.min(H - 60, Math.max(48, 56 + Math.log10(Math.max(0.1, L) * 10) * ((H - 120) / 5)));
    linija(ctx, px - 60, py, px + 60, py, k.klusinats, 3);
    const bx = px + len * Math.sin(st.th);
    const by = py + len * Math.cos(st.th);
    ctx.globalAlpha = 0.25;
    linija(ctx, px, py, px, py + len, k.klusinats, 1);
    ctx.globalAlpha = 1;
    linija(ctx, px, py, bx, by, k.teksts, 2);
    punkts(ctx, bx, by, 16, k.akcents2);
  },
  lasit(p) {
    const T = 2 * PI * Math.sqrt(sk(p, 'L', 1.5) / sk(p, 'g', 9.81));
    return [['Periods T', `${formatetSkaitli(T)} s`], ['Frekvence f', `${formatetSkaitli(1 / T)} Hz`], ['Piezīme', 'T aprēķināts mazu leņķu tuvinājumā']];
  },
  vienadojumi(p) {
    const L = sk(p, 'L', 1.5);
    const g = sk(p, 'g', 9.81);
    const T = 2 * PI * Math.sqrt(L / g);
    return [['Svārstību periods', 'T = 2π·√(L / g)', `T = 2π · √(${qfmt(L)} / ${qfmt(g)}) = ${qfmt(T)} s`], ['Frekvence', 'f = 1 / T', `f = 1 / ${qfmt(T)} = ${qfmt(1 / T)} Hz`]];
  },
};

const gaismasLausana: KanvasSimulacija = {
  id: 'refraction',
  statiska: true,
  bezLaika: true,
  parametri: [
    { id: 'n1', nosaukums: 'Laušanas koeficients n₁ (augšā)', vieniba: '', min: 1, max: 10, solis: 0.01, noklusejums: 1 },
    { id: 'n2', nosaukums: 'Laušanas koeficients n₂ (lejā)', vieniba: '', min: 1, max: 10, solis: 0.01, noklusejums: 1.5 },
    { id: 'al', nosaukums: 'Krišanas leņķis α', vieniba: '°', min: 0, max: 89, solis: 1, noklusejums: 40 },
  ],
  atiestatit: tukssStavoklis,
  solis() {},
  zimet(ctx, W, H, p, _st, k) {
    const n1 = sk(p, 'n1', 1);
    const n2 = sk(p, 'n2', 1.5);
    const a = rad(sk(p, 'al', 40));
    const sb = (n1 * Math.sin(a)) / n2;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) / 2 - 24;
    ctx.fillStyle = `rgba(59,130,255,${Math.min(0.42, 0.05 + 0.04 * (n1 - 1)).toFixed(3)})`;
    ctx.fillRect(0, 0, W, cy);
    ctx.fillStyle = `rgba(139,92,246,${Math.min(0.42, 0.05 + 0.04 * (n2 - 1)).toFixed(3)})`;
    ctx.fillRect(0, cy, W, H - cy);
    linija(ctx, 0, cy, W, cy, k.mala, 2);
    ctx.setLineDash([6, 6]);
    linija(ctx, cx, cy - R, cx, cy + R, k.klusinats, 1);
    ctx.setLineDash([]);
    teksts(ctx, `n₁ = ${formatetSkaitli(n1)}`, 14, 24, k.teksts, 14);
    teksts(ctx, `n₂ = ${formatetSkaitli(n2)}`, 14, H - 14, k.teksts, 14);
    bulta(ctx, cx - R * Math.sin(a), cy - R * Math.cos(a), cx - 4 * Math.sin(a), cy - 4 * Math.cos(a), k.bridinajums, 3);
    if (sb > 1) {
      bulta(ctx, cx, cy, cx + R * Math.sin(a), cy - R * Math.cos(a), k.slikts, 3);
      teksts(ctx, 'Pilnīgā iekšējā atstarošanās!', cx, cy + 40, k.slikts, 15, 'center');
    } else {
      const b = Math.asin(sb);
      bulta(ctx, cx, cy, cx + R * Math.sin(b), cy + R * Math.cos(b), k.labs, 3);
      teksts(ctx, 'β', cx + 22, cy + 42, k.labs, 14);
    }
    teksts(ctx, 'α', cx - 40, cy - 30, k.bridinajums, 14);
  },
  lasit(p) {
    const n1 = sk(p, 'n1', 1);
    const n2 = sk(p, 'n2', 1.5);
    const a = rad(sk(p, 'al', 40));
    const sb = (n1 * Math.sin(a)) / n2;
    const kr = n1 > n2 ? deg(Math.asin(n2 / n1)) : null;
    return [
      ['Laušanas leņķis β', sb > 1 ? 'nav (atstarošanās)' : `${formatetSkaitli(deg(Math.asin(sb)))}°`],
      ['Kritiskais leņķis', kr ? `${formatetSkaitli(kr)}°` : 'nav (n₁ ≤ n₂)'],
      ['n₁·sin α', formatetSkaitli(n1 * Math.sin(a))],
      ['n₂·sin β', sb > 1 ? '—' : formatetSkaitli(n2 * sb)],
    ];
  },
  vienadojumi(p) {
    const n1 = sk(p, 'n1', 1);
    const n2 = sk(p, 'n2', 1.5);
    const al = sk(p, 'al', 40);
    const sb = (n1 * Math.sin(rad(al))) / n2;
    const rinda2: SimVienadojumaRinda =
      sb > 1
        ? ['Lauztais stars', 'sin β = n₁·sin α / n₂', `sin β = ${qfmt(sb)} > 1 → pilnīgā iekšējā atstarošanās`]
        : ['Lauztais stars', 'sin β = n₁·sin α / n₂', `sin β = ${qfmt(sb)} → β = ${qfmt(deg(Math.asin(sb)))}°`];
    return [['Snelliusa likums', 'n₁·sin α = n₂·sin β', `${qfmt(n1)} · sin ${al}° = ${qfmt(n2)} · sin β`], rinda2];
  },
};

const vilni: KanvasSimulacija = {
  id: 'waves',
  parametri: [
    { id: 'f', nosaukums: 'Frekvence f', vieniba: 'Hz', min: 0.05, max: 10000, solis: 0.1, noklusejums: 1 },
    { id: 'A', nosaukums: 'Amplitūda A', vieniba: 'cm', min: 0.1, max: 1000, solis: 0.5, noklusejums: 5 },
    { id: 'v', nosaukums: 'Viļņa ātrums v', vieniba: 'm/s', min: 0.1, max: 100000, solis: 0.5, noklusejums: 4 },
  ],
  atiestatit: tukssStavoklis,
  solis(st, _p, dt) {
    st.t += dt;
  },
  zimet(ctx, W, H, p, st, k) {
    const f = sk(p, 'f', 1);
    const A = sk(p, 'A', 5);
    const v = sk(p, 'v', 4);
    const lam = v / f;
    const sc = (W - 40) / Math.max(1e-6, lam * 3);
    const my = H / 2;
    const ap = Math.min(H * 0.36, Math.max(12, 16 + Math.log10(Math.max(0.1, A) * 10) * 22));
    const visF = Math.min(3, Math.max(0.25, f));
    linija(ctx, 20, my, W - 20, my, k.mala, 1);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= W - 40; x += 2) {
      const y = my - ap * Math.sin(2 * PI * (x / sc / lam - visF * st.t));
      if (x) ctx.lineTo(20 + x, y);
      else ctx.moveTo(20 + x, y);
    }
    ctx.stroke();
    punkts(ctx, 20, my - ap * Math.sin(2 * PI * (-visF * st.t)), 6, k.bridinajums);
    teksts(ctx, `A = ${formatetSkaitli(A)} cm · λ = ${formatetSkaitli(lam)} m`, 24, my - ap - 10, k.klusinats, 12);
  },
  lasit(p) {
    const f = sk(p, 'f', 1);
    const v = sk(p, 'v', 4);
    return [['Periods T', `${formatetSkaitli(1 / f)} s`], ['Viļņa garums λ', `${formatetSkaitli(v / f)} m`], ['Frekvence f', `${formatetSkaitli(f)} Hz`], ['Ātrums v', `${formatetSkaitli(v)} m/s`]];
  },
  vienadojumi(p) {
    const f = sk(p, 'f', 1);
    const v = sk(p, 'v', 4);
    return [['Periods', 'T = 1 / f', `T = 1 / ${qfmt(f)} = ${qfmt(1 / f)} s`], ['Viļņa garums', 'λ = v / f', `λ = ${qfmt(v)} / ${qfmt(f)} = ${qfmt(v / f)} m`]];
  },
};

export const KANVAS_SIMULACIJAS: Record<string, KanvasSimulacija> = {
  freefall: brivaKrisana,
  motion: kustiba,
  newton: njutonaLikumi,
  incline: slipaPlakne,
  pendulum: svarsts,
  refraction: gaismasLausana,
  waves: vilni,
};

export function stavoklisUzLaiku(sim: KanvasSimulacija, p: SimParamVertibas, sekundes: number): SimStavoklis {
  const st = sim.atiestatit(p);
  if (sim.id === 'freefall') {
    st.t = Math.min(sekundes, Math.sqrt((2 * sk(p, 'h', 45)) / sk(p, 'g', 9.81)));
  } else if (sim.id === 'motion' || sim.id === 'newton' || sim.id === 'waves') {
    st.t = sekundes;
  } else if (sim.id === 'incline') {
    const a = slipaPlaknePaatrinajums(p);
    st.v = a * sekundes;
    st.s = Math.min(5, 0.5 * a * sekundes * sekundes);
  } else if (sim.id === 'pendulum') {
    const T = 2 * PI * Math.sqrt(sk(p, 'L', 1.5) / sk(p, 'g', 9.81));
    const eff = sekundes > 60 && Number.isFinite(T) && T > 0 ? sekundes % T : sekundes;
    const count = Math.max(80, Math.min(1800, Math.ceil(eff * 30)));
    for (let i = 0; i < count; i++) sim.solis(st, p, eff / count);
  }
  return st;
}
