'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Slidnis } from '@/components/ui/slider';
import {
  MODULU_KATALOGS,
  type IevietosanasVieta,
  type KedesStavoklis,
  type ModulaTips,
  type ModulaZona,
  aprekinatKedi,
  zimetModulaSimbolu,
  zimetOsciloskopu,
} from '@/lib/kede-fizika';
import type { KedesModulis } from '@/lib/tipi';
import { cn } from '@/lib/utils';

const SAKUMA_MODULI: KedesModulis[] = [
  { id: 'm1', tips: 'rezistors', vertiba: 6 },
  { id: 'm2', tips: 'spuldze', vertiba: 6 },
];

interface VilksanasStavoklis {
  avots: 'palete' | 'kede';
  tips: ModulaTips;
  modulaId?: string;
  sakumaX: number;
  sakumaY: number;
  x: number;
  y: number;
  aktiva: boolean;
  merkaIndekss: number | null;
  virsAudekla: boolean;
}

function koordinataUzCilpas(d: number, xK: number, y0: number, kw: number, kh: number): { x: number; y: number; virz: 'h' | 'v' } {
  if (d <= kw) return { x: xK + d, y: y0, virz: 'h' };
  if (d <= kw + kh) return { x: xK + kw, y: y0 + (d - kw), virz: 'v' };
  return { x: xK + kw - (d - kw - kh), y: y0 + kh, virz: 'h' };
}

function punktsUzKedes(s: number, x0: number, y0: number, kw: number, kh: number): [number, number] {
  const per = 2 * (kw + kh);
  const d = ((s % per) + per) % per;
  if (d < kw) return [x0 + d, y0];
  if (d < kw + kh) return [x0 + kw, y0 + (d - kw)];
  if (d < 2 * kw + kh) return [x0 + kw - (d - kw - kh), y0 + kh];
  return [x0, y0 + kh - (d - 2 * kw - kh)];
}

export default function MainstravaSim({ sakumaRezims = 'ac' }: { sakumaRezims?: 'ac' | 'dc' }) {
  const audeklsRef = useRef<HTMLCanvasElement | null>(null);
  const [rezims, setRezims] = useState<'ac' | 'dc'>(sakumaRezims);
  const [slegums, setSlegums] = useState<'virkne' | 'paraleli'>('virkne');
  const [amplitudaU0, setAmplitudaU0] = useState(12);
  const [frekvenceF, setFrekvenceF] = useState(1);
  const [darbojas, setDarbojas] = useState(true);
  const [moduli, setModuli] = useState<KedesModulis[]>(() => SAKUMA_MODULI.map((m) => ({ ...m })));
  const [izveletaisId, setIzveletaisId] = useState<string | null>('m2');
  const [vilksanaUi, setVilksanaUi] = useState<VilksanasStavoklis | null>(null);
  const [raditaji, setRaditaji] = useState({ t: '0.00 s', u: '0.0 V', i: '0.00 A', p: '0.0 W', z: '12.00 Ω' });

  const parRef = useRef({ rezims, slegums, U0: amplitudaU0, f: frekvenceF, darbojas, moduli, izveletaisId });
  parRef.current = { rezims, slegums, U0: amplitudaU0, f: frekvenceF, darbojas, moduli, izveletaisId };
  const vilksanaRef = useRef<VilksanasStavoklis | null>(null);
  const nakIdRef = useRef(20);
  const stRef = useRef<KedesStavoklis>({
    laiks: 0, nobide: 0, zaruNobide: {}, kondensatoraSpriegums: 0, spolesStrava: 0, vesture: [], moduluZonas: [], vietas: [],
  });

  const ievietotModuli = (tips: ModulaTips, indekss?: number) => {
    const jauns: KedesModulis = {
      id: `m${nakIdRef.current++}`,
      tips,
      vertiba: MODULU_KATALOGS[tips].noklVertiba,
      atverts: tips === 'sledzis' ? false : undefined,
      pargajis: tips === 'drosinatajs' ? false : undefined,
    };
    setModuli((iepr) => {
      const k = iepr.slice();
      const poz = indekss !== undefined ? Math.max(0, Math.min(k.length, indekss)) : k.length;
      k.splice(poz, 0, jauns);
      return k;
    });
    setIzveletaisId(jauns.id);
  };

  const parvietotUzVietu = (id: string, merkaIndekss: number) => {
    setModuli((iepr) => {
      const vec = iepr.findIndex((m) => m.id === id);
      if (vec === -1) return iepr;
      const k = iepr.slice();
      const [izn] = k.splice(vec, 1);
      k.splice(Math.max(0, Math.min(k.length, vec < merkaIndekss ? merkaIndekss - 1 : merkaIndekss)), 0, izn);
      return k;
    });
    setIzveletaisId(id);
  };

  const iestatitParaugu = (veids: 'ac-pamata' | 'drosinatajs' | 'diode' | 'ac-dc' | 'rlc' | 'paraleli') => {
    Object.assign(stRef.current, { laiks: 0, nobide: 0, zaruNobide: {}, kondensatoraSpriegums: 0, spolesStrava: 0, vesture: [] });
    setDarbojas(true);
    if (veids === 'ac-pamata') { setRezims('ac'); setSlegums('virkne'); setAmplitudaU0(12); setFrekvenceF(1); setModuli([{ id: 'p1', tips: 'rezistors', vertiba: 6 }, { id: 'p2', tips: 'spuldze', vertiba: 6 }]); setIzveletaisId('p2'); }
    else if (veids === 'drosinatajs') { setRezims('dc'); setSlegums('virkne'); setAmplitudaU0(12); setModuli([{ id: 'p1', tips: 'sledzis', vertiba: 0, atverts: false }, { id: 'p2', tips: 'drosinatajs', vertiba: 2, pargajis: false }, { id: 'p3', tips: 'spuldze', vertiba: 5 }]); setIzveletaisId('p2'); }
    else if (veids === 'diode') { setRezims('ac'); setSlegums('virkne'); setAmplitudaU0(14); setFrekvenceF(1); setModuli([{ id: 'p1', tips: 'diode', vertiba: 0 }, { id: 'p2', tips: 'spuldze', vertiba: 6 }, { id: 'p3', tips: 'ampermetrs', vertiba: 0 }]); setIzveletaisId('p2'); }
    else if (veids === 'ac-dc') { setRezims('ac'); setSlegums('virkne'); setAmplitudaU0(14); setFrekvenceF(1); setModuli([{ id: 'p1', tips: 'tilts', vertiba: 0 }, { id: 'p2', tips: 'kondensators', vertiba: 50 }, { id: 'p3', tips: 'spuldze', vertiba: 6 }, { id: 'p4', tips: 'ampermetrs', vertiba: 0 }]); setIzveletaisId('p1'); }
    else if (veids === 'rlc') { setRezims('ac'); setSlegums('virkne'); setAmplitudaU0(16); setFrekvenceF(1.2); setModuli([{ id: 'p1', tips: 'rezistors', vertiba: 4 }, { id: 'p2', tips: 'kondensators', vertiba: 50 }, { id: 'p3', tips: 'spole', vertiba: 1.2 }, { id: 'p4', tips: 'spuldze', vertiba: 6 }]); setIzveletaisId('p2'); }
    else { setRezims('ac'); setSlegums('paraleli'); setAmplitudaU0(12); setFrekvenceF(0.8); setModuli([{ id: 'p1', tips: 'sledzis', vertiba: 0, atverts: false }, { id: 'p2', tips: 'spuldze', vertiba: 6 }, { id: 'p3', tips: 'rezistors', vertiba: 12 }, { id: 'p4', tips: 'diode', vertiba: 0 }]); setIzveletaisId('p2'); }
  };

  useEffect(() => {
    const uzKustibu = (e: PointerEvent) => {
      const p = vilksanaRef.current;
      const cv = audeklsRef.current;
      if (!p || !cv) return;
      if (!p.aktiva && Math.hypot(e.clientX - p.sakumaX, e.clientY - p.sakumaY) <= 7) return;
      const r = cv.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      const virs = cx >= -12 && cx <= r.width + 12 && cy >= -12 && cy <= (r.width < 480 ? 190 : 232);
      let labaka: number | null = null;
      if (virs) {
        let minAtt = Infinity;
        for (const v of stRef.current.vietas) {
          const att = Math.hypot(cx - v.x, cy - v.y);
          if (att < minAtt) { minAtt = att; labaka = v.indekss; }
        }
      }
      const atj = { ...p, aktiva: true, x: e.clientX, y: e.clientY, virsAudekla: virs, merkaIndekss: labaka };
      vilksanaRef.current = atj;
      setVilksanaUi(atj);
    };
    const uzAtlaidesanu = () => {
      const p = vilksanaRef.current;
      if (!p) return;
      vilksanaRef.current = null;
      setVilksanaUi(null);
      if (!p.aktiva) {
        if (p.avots === 'palete') ievietotModuli(p.tips);
        else if (p.modulaId) {
          setIzveletaisId(p.modulaId);
          setModuli((iepr) => iepr.map((m) => m.id !== p.modulaId ? m : m.tips === 'sledzis' ? { ...m, atverts: !m.atverts } : m.tips === 'drosinatajs' && m.pargajis ? { ...m, pargajis: false } : m));
        }
        return;
      }
      if (p.avots === 'palete' && p.virsAudekla) ievietotModuli(p.tips, p.merkaIndekss ?? undefined);
      else if (p.avots === 'kede' && p.modulaId) {
        if (!p.virsAudekla) setModuli((iepr) => iepr.filter((m) => m.id !== p.modulaId));
        else if (p.merkaIndekss !== null) parvietotUzVietu(p.modulaId, p.merkaIndekss);
      }
    };
    window.addEventListener('pointermove', uzKustibu);
    window.addEventListener('pointerup', uzAtlaidesanu);
    window.addEventListener('pointercancel', uzAtlaidesanu);
    return () => { window.removeEventListener('pointermove', uzKustibu); window.removeEventListener('pointerup', uzAtlaidesanu); window.removeEventListener('pointercancel', uzAtlaidesanu); };
  }, []);

  useEffect(() => {
    const cv = audeklsRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let uiLaiks = 0;
    let W = 640;
    let H = 415;

    const fit = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(260, cv.parentElement?.clientWidth || 640);
      H = W < 480 ? 340 : 415;
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      cv.style.height = `${H}px`;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const kadrs = (tagad: number) => {
      const dt = Math.min(0.05, (tagad - last) / 1000);
      last = tagad;
      const pr = parRef.current;
      const st = stRef.current;
      const rez = aprekinatKedi(st, pr.moduli, pr.rezims, pr.slegums, pr.U0, pr.f, pr.darbojas, dt);
      if (rez.pargajusoId.length > 0) {
        const sId = new Set(rez.pargajusoId);
        setModuli((iepr) => iepr.map((m) => (sId.has(m.id) ? { ...m, pargajis: true } : m)));
      }
      if (tagad - uiLaiks > 120) {
        uiLaiks = tagad;
        setRaditaji({
          t: `${st.laiks.toFixed(2)} s`,
          u: rez.irTaisngriezis ? `${rez.uSlodze.toFixed(1)} V (DC)` : `${rez.uAvots.toFixed(1)} V`,
          i: `${rez.kopStrava.toFixed(2)} A`,
          p: `${rez.aktivaJauda.toFixed(1)} W`,
          z: rez.kopImpedance > 0 ? `${rez.kopImpedance.toFixed(2)} Ω` : '∞ Ω',
        });
      }
      ctx.clearRect(0, 0, W, H);
      zimetKedesAudeklu(ctx, st, pr.moduli, pr.rezims, pr.slegums, pr.U0, pr.izveletaisId, vilksanaRef.current, rez, W);
      raf = requestAnimationFrame(kadrs);
    };

    fit();
    window.addEventListener('resize', fit);
    raf = requestAnimationFrame(kadrs);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  }, []);

  const saktPaletesVilksanu = (tips: ModulaTips, e: React.PointerEvent) => {
    e.preventDefault();
    vilksanaRef.current = { avots: 'palete', tips, sakumaX: e.clientX, sakumaY: e.clientY, x: e.clientX, y: e.clientY, aktiva: false, merkaIndekss: null, virsAudekla: false };
  };

  const saktAudeklaVilksanu = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = audeklsRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const cx = e.clientX - r.left;
    const cy = e.clientY - r.top;
    for (const z of stRef.current.moduluZonas) {
      if (Math.hypot(cx - z.x, cy - z.y) <= 28) {
        e.preventDefault();
        vilksanaRef.current = { avots: 'kede', tips: z.tips, modulaId: z.id, sakumaX: e.clientX, sakumaY: e.clientY, x: e.clientX, y: e.clientY, aktiva: false, merkaIndekss: null, virsAudekla: true };
        return;
      }
    }
  };

  const parvietotModuli = (idx: number, dir: -1 | 1) => {
    setModuli((iepr) => {
      const m = idx + dir;
      if (m < 0 || m >= iepr.length) return iepr;
      const k = iepr.slice();
      [k[idx], k[m]] = [k[m], k[idx]];
      return k;
    });
  };

  return (
    <div className="space-y-4">
      <Karta>
        <KartasSaturs className="space-y-3 pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-bold">Moduļu palete (velc uz ķēdi vai uzspied)</span>
            <span className="text-xs text-muted-foreground">„Diožu tilts” (4 diodes) pārvērš AC par DC; pievieno kondensatoru izlīdzināšanai</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
            {(Object.keys(MODULU_KATALOGS) as ModulaTips[]).map((tips) => {
              const ap = MODULU_KATALOGS[tips];
              return (
                <button
                  key={tips}
                  type="button"
                  title={ap.apraksts}
                  onPointerDown={(e) => saktPaletesVilksanu(tips, e)}
                  className="flex touch-none select-none flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-secondary/20 p-2.5 text-xs font-semibold transition-all hover:border-solid hover:border-primary hover:bg-primary/10 cursor-grab active:cursor-grabbing"
                >
                  <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-primary fill-none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d={ap.simbolsSvg} />
                  </svg>
                  <span className="truncate">{ap.nosaukums}</span>
                </button>
              );
            })}
          </div>
        </KartasSaturs>
      </Karta>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Karta>
          <KartasSaturs className="space-y-3 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <Poga izmers="sm" variants={rezims === 'ac' ? 'default' : 'outline'} onClick={() => setRezims('ac')}>Maiņstrāva (AC)</Poga>
                <Poga izmers="sm" variants={rezims === 'dc' ? 'default' : 'outline'} onClick={() => setRezims('dc')}>Līdzstrāva (DC)</Poga>
                <Poga izmers="sm" variants={slegums === 'virkne' ? 'default' : 'outline'} onClick={() => setSlegums('virkne')}>Virknē</Poga>
                <Poga izmers="sm" variants={slegums === 'paraleli' ? 'default' : 'outline'} onClick={() => setSlegums('paraleli')}>Paralēli</Poga>
              </div>
              <div className="flex gap-1.5">
                <Poga variants="outline" izmers="sm" onClick={() => setDarbojas((d) => !d)}>
                  {darbojas ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {darbojas ? 'Pauze' : 'Atsākt'}
                </Poga>
                <Poga variants="outline" izmers="sm" onClick={() => { setModuli(SAKUMA_MODULI.map((m) => ({ ...m }))); setRezims(sakumaRezims); setSlegums('virkne'); setAmplitudaU0(12); setFrekvenceF(1); setDarbojas(true); }}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Atiestatīt
                </Poga>
              </div>
            </div>

            <div className={cn('overflow-hidden rounded-xl border bg-[#000000]', vilksanaUi?.aktiva && vilksanaUi.virsAudekla ? 'border-primary ring-2 ring-primary/30' : 'border-border')}>
              <canvas ref={audeklsRef} className="block w-full touch-none cursor-grab" onPointerDown={saktAudeklaVilksanu} />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {([['ac-pamata', 'AC pamata'], ['diode', '1 diode (pusperiods)'], ['ac-dc', 'AC → DC (diožu tilts)'], ['drosinatajs', 'Slēdzis + drošinātājs'], ['rlc', 'RLC ķēde'], ['paraleli', 'Paralēlā ķēde']] as const).map(([id, lbl]) => (
                <Poga key={id} variants="outline" izmers="sm" onClick={() => iestatitParaugu(id)}>{lbl}</Poga>
              ))}
            </div>
          </KartasSaturs>
        </Karta>

        <Karta>
          <KartasSaturs className="space-y-4 pt-4">
            <div className="space-y-2 rounded-xl border border-border bg-secondary/20 p-3">
              <div className="flex justify-between text-xs"><span>{rezims === 'ac' ? 'Amplitūda U₀' : 'Spriegums U'}</span><span className="font-mono font-bold">{amplitudaU0} V</span></div>
              <Slidnis min={2} max={24} step={1} value={[amplitudaU0]} onValueChange={([v]) => setAmplitudaU0(v)} />
              {rezims === 'ac' ? (
                <>
                  <div className="flex justify-between pt-1 text-xs"><span>Frekvence f</span><span className="font-mono font-bold">{frekvenceF} Hz (T = {(1 / frekvenceF).toFixed(2)} s)</span></div>
                  <Slidnis min={0.2} max={3} step={0.1} value={[frekvenceF]} onValueChange={([v]) => setFrekvenceF(Number(v.toFixed(1)))} />
                </>
              ) : null}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold">Moduļi ķēdē ({moduli.length})</h3>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {moduli.map((m, idx) => {
                  const ap = MODULU_KATALOGS[m.tips];
                  return (
                    <div
                      key={m.id}
                      onClick={() => setIzveletaisId(m.id)}
                      className={cn('space-y-2 rounded-xl border p-2.5 text-xs', izveletaisId === m.id ? 'border-primary bg-primary/5' : 'border-border bg-secondary/20')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{idx + 1}. {ap.nosaukums}</span>
                        <div className="flex gap-1">
                          <Poga variants="ghost" izmers="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); parvietotModuli(idx, -1); }}><ArrowUp className="h-3.5 w-3.5" /></Poga>
                          <Poga variants="ghost" izmers="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); parvietotModuli(idx, 1); }}><ArrowDown className="h-3.5 w-3.5" /></Poga>
                          <Poga variants="ghost" izmers="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); setModuli((iepr) => iepr.filter((x) => x.id !== m.id)); }}><Trash2 className="h-3.5 w-3.5" /></Poga>
                        </div>
                      </div>
                      {m.tips === 'sledzis' ? (
                        <Poga izmers="sm" variants="outline" onClick={() => setModuli((iepr) => iepr.map((x) => (x.id === m.id ? { ...x, atverts: !x.atverts } : x)))}>
                          {m.atverts ? 'Atvērts (ieslēgt)' : 'Aizvērts (izslēgt)'}
                        </Poga>
                      ) : m.tips === 'drosinatajs' && m.pargajis ? (
                        <Poga izmers="sm" variants="destructive" onClick={() => setModuli((iepr) => iepr.map((x) => (x.id === m.id ? { ...x, pargajis: false } : x)))}>
                          Drošinātājs pārgājis — nomainīt
                        </Poga>
                      ) : ap.vieniba ? (
                        <div className="flex items-center gap-2">
                          <Slidnis min={ap.min} max={ap.max} step={ap.solis} value={[m.vertiba]} onValueChange={([v]) => setModuli((iepr) => iepr.map((x) => (x.id === m.id ? { ...x, vertiba: v } : x)))} className="flex-1" />
                          <span className="w-14 text-right font-mono font-semibold">{m.vertiba} {ap.vieniba}</span>
                        </div>
                      ) : null}
                      {m.tips === 'kondensators' ? (
                        <Poga izmers="sm" variants="outline" onClick={() => { stRef.current.kondensatoraSpriegums = 0; }}>Izlādēt kondensatoru</Poga>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </KartasSaturs>
        </Karta>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[['Laiks', raditaji.t], ['Spriegums', raditaji.u], ['Strāva I', raditaji.i], ['Jauda P', raditaji.p], ['Impedance Z', raditaji.z]].map(([l, v]) => (
          <Karta key={l}><KartasSaturs className="pt-3"><div className="text-xs text-muted-foreground">{l}</div><div className="font-mono text-sm font-bold">{v}</div></KartasSaturs></Karta>
        ))}
      </div>

      {vilksanaUi?.aktiva ? (
        <div
          style={{ left: vilksanaUi.x, top: vilksanaUi.y }}
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-primary bg-card/95 px-3 py-1.5 text-xs font-bold shadow-xl"
        >
          {MODULU_KATALOGS[vilksanaUi.tips].nosaukums}
        </div>
      ) : null}
    </div>
  );
}

function zimetKedesAudeklu(
  ctx: CanvasRenderingContext2D,
  st: KedesStavoklis,
  moduli: KedesModulis[],
  rezims: 'ac' | 'dc',
  slegums: 'virkne' | 'paraleli',
  U0: number,
  izvId: string | null,
  vilksana: VilksanasStavoklis | null,
  rez: ReturnType<typeof aprekinatKedi>,
  W: number,
): void {
  const siaurs = W < 480;
  const x0 = Math.max(siaurs ? 48 : 44, W * 0.11);
  const kw = Math.min(W - 2 * x0, 500);
  const xK = (W - kw) / 2;
  const y0 = siaurs ? 26 : 32;
  const kh = siaurs ? 132 : 166;
  const zonas: ModulaZona[] = [];
  const vietas: IevietosanasVieta[] = [];
  const kondDala = U0 > 0 ? st.kondensatoraSpriegums / U0 : 0;
  const slodzes = moduli.filter((m) => !['sledzis', 'drosinatajs', 'ampermetrs', 'tilts'].includes(m.tips));
  const aktVilks = vilksana?.aktiva ? vilksana : null;

  if (slegums === 'virkne' || slodzes.length <= 1) {
    ctx.strokeStyle = rez.partraukums ? '#64748b' : '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(xK, y0, kw, kh);
    const per = 2 * (kw + kh);
    ctx.fillStyle = Math.abs(rez.kopStrava) < 0.01 ? '#64748b' : rez.kopStrava >= 0 ? '#38b6ff' : '#fb923c';
    for (let k = 0; k < 22; k++) {
      const [px, py] = punktsUzKedes(st.nobide + (k * per) / 22, xK, y0, kw, kh);
      ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
    }
    const pMod = kw + kh + kw;
    for (let sl = 0; sl <= moduli.length; sl++) {
      const ps = koordinataUzCilpas(((sl + 0.5) / (moduli.length + 1)) * pMod, xK, y0, kw, kh);
      vietas.push({ indekss: sl, x: ps.x, y: ps.y });
    }
    moduli.forEach((m, i) => {
      const poz = koordinataUzCilpas(((i + 1) / (moduli.length + 1)) * pMod, xK, y0, kw, kh);
      zimetModulaSimbolu(ctx, m, i, poz.x, poz.y, poz.virz, rez.kopStrava, rez.uAvots, kondDala, m.id === izvId, aktVilks?.modulaId === m.id, zonas);
    });
  } else {
    const pirmaisX = xK + kw * 0.34;
    const pedejaisX = xK + kw;
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xK, y0); ctx.lineTo(pedejaisX, y0); ctx.moveTo(xK, y0 + kh); ctx.lineTo(pedejaisX, y0 + kh); ctx.moveTo(xK, y0); ctx.lineTo(xK, y0 + kh); ctx.stroke();
    slodzes.forEach((m, zIdx) => {
      const idx = moduli.indexOf(m);
      const zx = pirmaisX + (zIdx / Math.max(1, slodzes.length - 1)) * (pedejaisX - pirmaisX);
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(zx, y0); ctx.lineTo(zx, y0 + kh); ctx.stroke();
      zimetModulaSimbolu(ctx, m, idx, zx, y0 + kh / 2, 'v', rez.zaruStravas[m.id] || 0, rez.uAvots, kondDala, m.id === izvId, aktVilks?.modulaId === m.id, zonas);
      vietas.push({ indekss: idx, x: zx, y: y0 + kh / 2 });
    });
    vietas.push({ indekss: moduli.length, x: Math.min(W - 24, xK + kw + 20), y: y0 + kh / 2 });
  }

  const avY = y0 + kh / 2;
  ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(xK, avY, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#38b6ff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#38b6ff'; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(rezims === 'ac' ? '~ AC' : '± DC', xK, avY + 4);
  st.moduluZonas = zonas;
  st.vietas = vietas;
  zimetOsciloskopu(ctx, st, rez, W, U0, siaurs);
}
