import type { KedesModulis } from './tipi';

export type ModulaTips = KedesModulis['tips'];

export interface ModulaApraksts {
  nosaukums: string;
  apraksts: string;
  simbolsSvg: string;
  noklVertiba: number;
  min: number;
  max: number;
  solis: number;
  vieniba: string;
}

export interface ModulaZona {
  id: string;
  indekss: number;
  tips: ModulaTips;
  x: number;
  y: number;
}

export interface IevietosanasVieta {
  indekss: number;
  x: number;
  y: number;
}

export interface KedesStavoklis {
  laiks: number;
  nobide: number;
  zaruNobide: Record<string, number>;
  kondensatoraSpriegums: number;
  spolesStrava: number;
  vesture: { t: number; u: number; uDc?: number; i: number }[];
  moduluZonas: ModulaZona[];
  vietas: IevietosanasVieta[];
}

export const MODULU_KATALOGS: Record<ModulaTips, ModulaApraksts> = {
  spuldze: {
    nosaukums: 'Spuldze',
    apraksts: 'Spīd atkarībā no jaudas P = U·I',
    simbolsSvg: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm-3.5 9 2-4 3 3 2-4',
    noklVertiba: 6,
    min: 2,
    max: 30,
    solis: 1,
    vieniba: 'Ω',
  },
  rezistors: {
    nosaukums: 'Rezistors',
    apraksts: 'Ierobežo strāvu (Ω)',
    simbolsSvg: 'M2 12h4l2-5 3 10 3-10 3 10 2-5h3',
    noklVertiba: 10,
    min: 1,
    max: 40,
    solis: 1,
    vieniba: 'Ω',
  },
  sledzis: {
    nosaukums: 'Slēdzis',
    apraksts: 'Atver vai aizver ķēdi',
    simbolsSvg: 'M4 14a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm12 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM7.5 13 17 7',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
  drosinatajs: {
    nosaukums: 'Drošinātājs',
    apraksts: 'Pārdeg pie pārslodzes',
    simbolsSvg: 'M7 7h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm0 5c2-3 4-3 5 0s3 3 5 0',
    noklVertiba: 2.5,
    min: 0.5,
    max: 8,
    solis: 0.5,
    vieniba: 'A',
  },
  kondensators: {
    nosaukums: 'Kondensators',
    apraksts: 'Bloķē DC, vada AC ar fāzi',
    simbolsSvg: 'M3 12h7M14 12h7M10 6v12M14 6v12',
    noklVertiba: 80,
    min: 10,
    max: 300,
    solis: 10,
    vieniba: 'mF',
  },
  spole: {
    nosaukums: 'Spole',
    apraksts: 'Induktivitāte L (H)',
    simbolsSvg: 'M2 14h3a2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0h2',
    noklVertiba: 1.0,
    min: 0.2,
    max: 4.0,
    solis: 0.2,
    vieniba: 'H',
  },
  diode: {
    nosaukums: 'Diode',
    apraksts: 'Pusperioda taisngriezis: vada vienā virzienā',
    simbolsSvg: 'M3 12h5m8 0h5M8 7l8 5-8 5V7Zm8 0v10',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
  tilts: {
    nosaukums: 'Diožu tilts',
    apraksts: '4 diožu tilts: pārvērš AC par vienvirziena DC',
    simbolsSvg: 'M12 3l8 9-8 9-8-9 8-9Zm-1.5 3.5 3 1.5-3 1.5v-3Zm0 8 3 1.5-3 1.5v-3Z',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
  ampermetrs: {
    nosaukums: 'Ampērmetrs',
    apraksts: 'Mēra strāvu I (A)',
    simbolsSvg: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-2.5 11 2.5-6 2.5 6m-4.2-2h3.4',
    noklVertiba: 0,
    min: 0,
    max: 1,
    solis: 1,
    vieniba: '',
  },
};

export interface KedesSolisRezultats {
  kopStrava: number;
  kopImpedance: number;
  aktivaJauda: number;
  uAvots: number;
  uSlodze: number;
  irTaisngriezis: boolean;
  partraukums: boolean;
  irPargajisDrosinatajs: boolean;
  zaruStravas: Record<string, number>;
  pargajusoId: string[];
}

export function aprekinatKedi(
  st: KedesStavoklis,
  moduli: KedesModulis[],
  rezims: 'ac' | 'dc',
  slegums: 'virkne' | 'paraleli',
  U0: number,
  f: number,
  aktiva: boolean,
  dt: number,
): KedesSolisRezultats {
  if (aktiva) st.laiks += dt;
  const omega = 2 * Math.PI * f;
  const uAvots = rezims === 'ac' ? U0 * Math.sin(omega * st.laiks) : U0;
  const irAtverts = moduli.some((m) => m.tips === 'sledzis' && m.atverts);
  const irPargajisDrosinatajs = moduli.some((m) => m.tips === 'drosinatajs' && m.pargajis);
  const partraukums = irAtverts || irPargajisDrosinatajs;

  const slodzes = moduli.filter((m) => !['sledzis', 'drosinatajs', 'ampermetrs', 'tilts'].includes(m.tips));
  const irTilts = moduli.some((m) => m.tips === 'tilts');
  const irDiode = moduli.some((m) => m.tips === 'diode');
  const irTaisngriezis = rezims === 'ac' && (irTilts || (irDiode && (slegums === 'virkne' || slodzes.length <= 1)));

  let kopStrava = 0;
  let kopImpedance = 0;
  let aktivaJauda = 0;
  let uSlodze = uAvots;
  const zaruStravas: Record<string, number> = {};

  if (slegums === 'virkne' || slodzes.length <= 1) {
    const r = aprekinatVirkni(st, moduli, rezims, U0, omega, uAvots, irTilts, irTaisngriezis, partraukums, aktiva, dt);
    kopStrava = r.kopStrava;
    kopImpedance = r.kopImpedance;
    uSlodze = r.uSlodze;
    aktivaJauda = kopStrava * kopStrava * r.rSum;
    for (const m of moduli) zaruStravas[m.id] = kopStrava;
  } else {
    const r = aprekinatParaleli(st, slodzes, rezims, U0, omega, uAvots, irTilts, partraukums, aktiva, dt);
    kopStrava = r.kopStrava;
    kopImpedance = r.kopImpedance;
    aktivaJauda = r.aktivaJauda;
    uSlodze = r.uSlodze;
    Object.assign(zaruStravas, r.zaruStravas);
  }

  const pargajusoId =
    aktiva && !partraukums
      ? moduli.filter((m) => m.tips === 'drosinatajs' && !m.pargajis && Math.abs(kopStrava) > m.vertiba).map((m) => m.id)
      : [];

  if (aktiva) {
    st.nobide += kopStrava * dt * 36;
    for (const m of slodzes) st.zaruNobide[m.id] = (st.zaruNobide[m.id] || 0) + (zaruStravas[m.id] || 0) * dt * 36;
    st.vesture.push({ t: st.laiks, u: uAvots, uDc: irTaisngriezis ? uSlodze : undefined, i: kopStrava });
    while (st.vesture.length > 0 && st.laiks - st.vesture[0].t > 2.5) st.vesture.shift();
  }
  return { kopStrava, kopImpedance, aktivaJauda, uAvots, uSlodze, irTaisngriezis, partraukums, irPargajisDrosinatajs, zaruStravas, pargajusoId };
}

function aprekinatVirkni(
  st: KedesStavoklis,
  moduli: KedesModulis[],
  rezims: 'ac' | 'dc',
  U0: number,
  omega: number,
  uAvots: number,
  irTilts: boolean,
  irTaisngriezis: boolean,
  partraukums: boolean,
  aktiva: boolean,
  dt: number,
) {
  const rSum = Math.max(0.5, moduli.reduce((s, m) => s + (m.tips === 'rezistors' || m.tips === 'spuldze' ? m.vertiba : 0), 0));
  const lSum = moduli.reduce((s, m) => s + (m.tips === 'spole' ? m.vertiba : 0), 0);
  const invC = moduli.reduce((s, m) => s + (m.tips === 'kondensators' ? 1 / (m.vertiba * 1e-3) : 0), 0);
  const cSum = invC > 0 ? 1 / invC : 0;
  let kopStrava = 0;
  let kopImpedance = rSum;
  let uSlodze = uAvots;

  if (rezims === 'ac' && irTaisngriezis) {
    const uTaisng = irTilts ? Math.abs(uAvots) : Math.max(0, uAvots);
    if (!partraukums) {
      if (cSum > 0 && aktiva) {
        if (uTaisng > st.kondensatoraSpriegums) st.kondensatoraSpriegums += (uTaisng - st.kondensatoraSpriegums) * Math.min(1, dt * 35);
        else st.kondensatoraSpriegums *= Math.exp(-dt / Math.max(0.15, rSum * cSum));
      }
      uSlodze = cSum > 0 ? st.kondensatoraSpriegums : uTaisng;
      kopStrava = uSlodze / rSum;
    } else uSlodze = 0;
  } else if (rezims === 'ac') {
    const xl = omega * lSum;
    const xc = cSum > 0 ? 1 / (omega * cSum) : 0;
    kopImpedance = Math.sqrt(rSum * rSum + (xl - xc) * (xl - xc));
    if (!partraukums) {
      const faze = Math.atan2(xl - xc, rSum);
      kopStrava = (U0 / kopImpedance) * Math.sin(omega * st.laiks - faze);
      st.kondensatoraSpriegums = cSum > 0 ? -((U0 * xc) / kopImpedance) * Math.cos(omega * st.laiks - faze) : 0;
    }
  } else if (!partraukums) {
    if (cSum > 0) {
      if (aktiva) st.kondensatoraSpriegums += ((U0 - st.kondensatoraSpriegums) / Math.max(0.2, rSum * cSum)) * dt;
      kopStrava = (U0 - st.kondensatoraSpriegums) / rSum;
    } else if (lSum > 0) {
      if (aktiva) st.spolesStrava += ((U0 / rSum - st.spolesStrava) / Math.max(0.15, lSum / rSum)) * dt;
      kopStrava = st.spolesStrava;
    } else kopStrava = U0 / rSum;
  }
  return { kopStrava, kopImpedance, uSlodze, rSum };
}

function aprekinatParaleli(
  st: KedesStavoklis,
  slodzes: KedesModulis[],
  rezims: 'ac' | 'dc',
  U0: number,
  omega: number,
  uAvots: number,
  irTilts: boolean,
  partraukums: boolean,
  aktiva: boolean,
  dt: number,
) {
  let uBar = uAvots;
  let uSlodze = uAvots;
  if (irTilts && rezims === 'ac') {
    const uT = Math.abs(uAvots);
    const parC = slodzes.reduce((s, m) => s + (m.tips === 'kondensators' ? m.vertiba * 1e-3 : 0), 0);
    const parInvR = slodzes.reduce((s, m) => s + (m.tips === 'rezistors' || m.tips === 'spuldze' ? 1 / m.vertiba : 0), 0);
    const parR = parInvR > 0 ? 1 / parInvR : 10;
    if (parC > 0 && aktiva && !partraukums) {
      if (uT > st.kondensatoraSpriegums) st.kondensatoraSpriegums += (uT - st.kondensatoraSpriegums) * Math.min(1, dt * 35);
      else st.kondensatoraSpriegums *= Math.exp(-dt / Math.max(0.15, parR * parC));
    }
    uBar = parC > 0 ? st.kondensatoraSpriegums : uT;
    uSlodze = partraukums ? 0 : uBar;
  }

  let kopStrava = 0;
  let kopVad = 0;
  let aktivaJauda = 0;
  const zaruStravas: Record<string, number> = {};
  if (!partraukums) {
    for (const m of slodzes) {
      let iz = 0;
      if (m.tips === 'rezistors' || m.tips === 'spuldze') {
        iz = uBar / m.vertiba;
        kopVad += 1 / m.vertiba;
        aktivaJauda += iz * iz * m.vertiba;
      } else if (m.tips === 'kondensators' && rezims === 'ac' && !irTilts) {
        const xc = 1 / (omega * m.vertiba * 1e-3);
        iz = (U0 / xc) * Math.cos(omega * st.laiks);
        kopVad += 1 / xc;
      } else if (m.tips === 'spole') {
        if (rezims === 'ac' && !irTilts) { const xl = omega * m.vertiba; iz = -(U0 / xl) * Math.cos(omega * st.laiks); kopVad += 1 / xl; }
        else { iz = uBar / 2; kopVad += 0.5; }
      } else if (m.tips === 'diode') { iz = uBar > 0 ? uBar / 8 : 0; kopVad += 1 / 8; }
      zaruStravas[m.id] = iz;
      kopStrava += iz;
    }
  }
  return { kopStrava, kopImpedance: kopVad > 0 ? 1 / kopVad : 0, aktivaJauda, uSlodze, zaruStravas };
}

export function zimetModulaSimbolu(
  ctx: CanvasRenderingContext2D,
  m: KedesModulis,
  indekss: number,
  mx: number,
  my: number,
  virz: 'h' | 'v',
  strava: number,
  uAvots: number,
  kondDala: number,
  izvelets: boolean,
  vilkts: boolean,
  zonas: ModulaZona[],
): void {
  zonas.push({ id: m.id, indekss, tips: m.tips, x: mx, y: my });
  ctx.save();
  if (vilkts) ctx.globalAlpha = 0.28;
  ctx.translate(mx, my);
  if (izvelets && !vilkts) {
    ctx.strokeStyle = 'rgba(56,189,248,0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (virz === 'v') ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#070b18';
  ctx.fillRect(-26, -15, 52, 30);
  zimetModulaDetalas(ctx, m, strava, uAvots, kondDala);
  ctx.restore();

  ctx.fillStyle = m.pargajis ? '#ef4444' : '#94a3b8';
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const uzraksts =
    m.tips === 'rezistors' || m.tips === 'spuldze' ? `${m.vertiba} Ω`
      : m.tips === 'drosinatajs' ? (m.pargajis ? 'Pārdeg!' : `≤${m.vertiba} A`)
      : m.tips === 'kondensators' ? `${m.vertiba} mF`
      : m.tips === 'spole' ? `${m.vertiba} H`
      : m.tips === 'sledzis' ? (m.atverts ? 'Atvērts' : 'Aizvērts')
      : m.tips === 'tilts' ? 'AC → DC'
      : m.tips === 'ampermetrs' ? `${Math.abs(strava).toFixed(2)} A`
      : MODULU_KATALOGS[m.tips].nosaukums;
  ctx.fillText(uzraksts, virz === 'h' ? mx : mx + 32, virz === 'h' ? my + 24 : my + 4);
}

function zimetModulaDetalas(ctx: CanvasRenderingContext2D, m: KedesModulis, strava: number, uAvots: number, kondDala: number): void {
  if (m.tips === 'rezistors') {
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-26, 0);
    for (let z = 0; z < 6; z++) ctx.lineTo(-21 + z * 8.4, z % 2 === 0 ? -8 : 8);
    ctx.lineTo(26, 0); ctx.stroke();
  } else if (m.tips === 'spuldze') {
    const spoz = Math.min(1, (strava * strava * m.vertiba) / 28);
    ctx.fillStyle = `rgba(250,204,21,${0.12 + 0.78 * spoz})`;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = spoz > 0.15 ? '#fde047' : '#94a3b8'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(-2, -5); ctx.lineTo(2, 3); ctx.lineTo(7, -5); ctx.stroke();
  } else if (m.tips === 'sledzis') {
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(-18, 0, 3.5, 0, Math.PI * 2); ctx.arc(18, 0, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = m.atverts ? '#ef4444' : '#22c55e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, m.atverts ? -15 : 0); ctx.stroke();
  } else if (m.tips === 'drosinatajs') {
    ctx.strokeStyle = m.pargajis ? '#ef4444' : '#94a3b8'; ctx.lineWidth = 2; ctx.strokeRect(-20, -9, 40, 18);
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(m.pargajis ? -5 : 18, m.pargajis ? -4 : 0); ctx.stroke();
  } else if (m.tips === 'kondensators') {
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, -13); ctx.lineTo(-6, 13); ctx.moveTo(6, -13); ctx.lineTo(6, 13); ctx.stroke();
    if (Math.abs(kondDala) > 0.05) { ctx.fillStyle = '#38bdf8'; ctx.font = '700 10px sans-serif'; ctx.fillText('+', -14, -7); }
  } else if (m.tips === 'spole') {
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let b = 0; b < 4; b++) ctx.arc(-15 + b * 10, 0, 5, Math.PI, 0, false);
    ctx.stroke();
  } else if (m.tips === 'diode') {
    ctx.fillStyle = uAvots >= 0 && Math.abs(strava) > 0.01 ? '#22c55e' : '#64748b';
    ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-10, 10); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(10, 10); ctx.stroke();
  } else if (m.tips === 'tilts') {
    const poz = uAvots >= 0; const akt = Math.abs(strava) > 0.01;
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(16, 0); ctx.lineTo(0, 13); ctx.lineTo(-16, 0); ctx.closePath(); ctx.stroke();
    [[8, -6.5, akt && poz], [-8, 6.5, akt && poz], [-8, -6.5, akt && !poz], [8, 6.5, akt && !poz]].forEach(([dx, dy, deg]) => {
      ctx.fillStyle = deg ? '#22c55e' : '#475569'; ctx.beginPath(); ctx.arc(Number(dx), Number(dy), 3.2, 0, Math.PI * 2); ctx.fill();
    });
  } else if (m.tips === 'ampermetrs') {
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#22c55e'; ctx.font = '700 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('A', 0, 4);
  }
}

export function zimetOsciloskopu(
  ctx: CanvasRenderingContext2D,
  st: KedesStavoklis,
  rez: KedesSolisRezultats,
  W: number,
  U0: number,
  siaurs: boolean,
): void {
  const gx0 = siaurs ? 28 : 42;
  const gy0 = siaurs ? 196 : 248;
  const gw = W - (siaurs ? 40 : 60);
  const gh = siaurs ? 124 : 142;
  const vid = gy0 + gh / 2;

  ctx.strokeStyle = '#334155'; ctx.lineWidth = 1; ctx.strokeRect(gx0, gy0, gw, gh);
  ctx.beginPath(); ctx.moveTo(gx0, vid); ctx.lineTo(gx0 + gw, vid); ctx.stroke();
  ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#38b6ff'; ctx.fillText(rez.irTaisngriezis ? '--- u_ac' : '— u(t) (V)', gx0 + 8, gy0 + 14);
  if (rez.irTaisngriezis) { ctx.fillStyle = '#22c55e'; ctx.fillText('— u_dc', gx0 + 74, gy0 + 14); }
  ctx.fillStyle = '#fb923c'; ctx.fillText('— i(t)', gx0 + (rez.irTaisngriezis ? 132 : 84), gy0 + 14);

  const pts = st.vesture;
  if (pts.length < 2) return;
  const mU = Math.max(24, U0);
  const mI = Math.max(4, ...pts.map((p) => Math.abs(p.i)));
  const likne = (fn: (p: typeof pts[number]) => number, kr: string, maks: number, raust: boolean) => {
    ctx.save(); ctx.strokeStyle = kr; ctx.lineWidth = raust ? 1.5 : 2.2;
    if (raust) { ctx.globalAlpha = 0.5; ctx.setLineDash([4, 4]); }
    ctx.beginPath();
    pts.forEach((p, i) => {
      const px = gx0 + ((2.5 - (st.laiks - p.t)) / 2.5) * gw;
      const py = vid - (fn(p) / maks) * (gh * 0.42);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke(); ctx.restore();
  };
  likne((p) => p.u, '#38b6ff', mU, rez.irTaisngriezis);
  if (rez.irTaisngriezis) likne((p) => p.uDc ?? 0, '#22c55e', mU, false);
  likne((p) => p.i, '#fb923c', mI, false);
}
