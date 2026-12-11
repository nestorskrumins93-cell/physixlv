'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { Slidnis } from '@/components/ui/slider';
import { formatetSkaitli, parsetSkaitli } from '@/lib/aprekins';
import {
  ATM_PA,
  AVOGADRO,
  BOLCMANA_K,
  GAZES_B_OPCIJAS,
  GAZE_A,
  NU_IEVAD_MAX,
  NU_MAX,
  R_GAZE,
  T_IEVAD_MAX,
  T_MAX,
  T_MIN,
  V_IEVAD_MAX,
  V_MAX,
  V_MIN,
  type FiksacijasRezims,
  type GazeBTips,
  type GazesStavoklis,
  gSk,
  iegutCilindraIzkartojumu,
  pasreizejaisSpiediensKPa,
  rmsFizikals,
  sinhronizetDalinas,
  solisGazesFizika,
  vizAtrumaMerogs,
  zimetAtrumuSadalijumu,
  zimetGazeCilindru,
  zinatniskiGaze,
} from '@/lib/gaze-zimesana';
import type { SimKrasas } from '@/lib/simulaciju-dzinejs';

function izveidotSakumaStavokli(): GazesStavoklis {
  const st: GazesStavoklis = {
    gazeB: 'o2',
    nuA: 2,
    nuB: 2,
    T: 300,
    V: 50,
    fiksacija: 'none',
    fiksetaisP: 199.54,
    darbojas: true,
    siltumaZibsnis: 0,
    suknisA: 0,
    suknisB: 0,
    virzulaZibsnis: 0,
    sienasZibsnis: 0,
    sitieniLaiks: [],
    sitieniSekunde: 0,
    simLaiks: 0,
    velkVirzuli: false,
    virsVirzula: false,
    ieprAtrumsA: vizAtrumaMerogs(300, GAZE_A.M),
    ieprAtrumsB: vizAtrumaMerogs(300, GAZES_B_OPCIJAS.o2.M),
    dalinas: [],
  };
  sinhronizetDalinas(st);
  return st;
}

function iegutGazeKrasas(tumsais: boolean): SimKrasas {
  return tumsais
    ? { teksts: '#f8fafc', klusinats: '#94a3b8', akcents: '#38b6ff', akcents2: '#8f1eae', labs: '#22c55e', slikts: '#ef4444', bridinajums: '#f59e0b', mala: '#1f48ff' }
    : { teksts: '#000000', klusinats: '#4b5563', akcents: '#1f48ff', akcents2: '#4910bc', labs: '#16a34a', slikts: '#dc2626', bridinajums: '#d97706', mala: '#cbd5e1' };
}

function aprekinatIzvadus(st: GazesStavoklis) {
  const gB = GAZES_B_OPCIJAS[st.gazeB];
  const nuKop = st.nuA + st.nuB;
  const Vm3 = st.V * 1e-3;
  const pPa = (nuKop * R_GAZE * st.T) / Vm3;
  const pKPa = pPa / 1000;
  const UA = (GAZE_A.i / 2) * st.nuA * R_GAZE * st.T;
  const UB = (gB.i / 2) * st.nuB * R_GAZE * st.T;
  const rmsA = st.nuA > 0 ? rmsFizikals(st.T, GAZE_A.M) : 0;
  const rmsB = st.nuB > 0 ? rmsFizikals(st.T, gB.M) : 0;
  const lasijumi: [string, string][] = [
    ['Spiediens p', `${gSk(pKPa)} kPa (${gSk(pPa / ATM_PA)} atm)`],
    ['Parciālie spiedieni', `He: ${gSk((st.nuA * R_GAZE * st.T) / Vm3 / 1000)} · ${gB.formula}: ${gSk((st.nuB * R_GAZE * st.T) / Vm3 / 1000)} kPa`],
    ['Iekšējā enerģija U', `${gSk(UA + UB)} J`],
    ['Molekulu skaits N', `${zinatniskiGaze(nuKop * AVOGADRO)} (${formatetSkaitli(nuKop)} mol)`],
    [`Ātrums v_rms (He / ${gB.formula})`, `${st.nuA > 0 ? Math.round(rmsA) : '—'} / ${st.nuB > 0 ? Math.round(rmsB) : '—'} m/s`],
    ['Vid. transl. kin. en. Ē_k', `${zinatniskiGaze(1.5 * BOLCMANA_K * st.T)} J`],
  ];
  const vienadojumi: [string, string, string][] = [
    ['Ideālas gāzes stāvokļa vienādojums', 'p = ν·R·T / V', `p = ${gSk(nuKop)} · 8,314 · ${gSk(st.T)} / ${gSk(Vm3)} = ${gSk(pKPa)} kPa`],
    ['Iekšējā enerģija (maisījums)', `U = (3/2·ν_A + ${gB.i}/2·ν_B)·R·T`, `U = ${gSk(UA)} + ${gSk(UB)} = ${gSk(UA + UB)} J`],
    ['Vidējais kvadrātiskais ātrums', 'v_rms = √(3·R·T / M)', `He: ${Math.round(rmsA)} m/s · ${gB.formula}: ${Math.round(rmsB)} m/s`],
  ];
  return { lasijumi, vienadojumi };
}

export function GazeSim() {
  const { stavoklis: appStavoklis } = izmantotLietotni();
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const distRef = useRef<HTMLCanvasElement | null>(null);
  const stRef = useRef<GazesStavoklis>(izveidotSakumaStavokli());
  const krasasRef = useRef(iegutGazeKrasas(appStavoklis.tema === 'dark'));
  krasasRef.current = iegutGazeKrasas(appStavoklis.tema === 'dark');

  const [uiSt, setUiSt] = useState({ gazeB: 'o2' as GazeBTips, nuA: 2, nuB: 2, T: 300, V: 50, fiksacija: 'none' as FiksacijasRezims, fiksetaisP: 199.54, darbojas: true });
  const [raditGrafiku, setRaditGrafiku] = useState(true);
  const [bridinajums, setBridinajums] = useState('');
  const [izvadi, setIzvadi] = useState(() => aprekinatIzvadus(stRef.current));

  const sinhUi = useCallback(() => {
    const s = stRef.current;
    setUiSt({ gazeB: s.gazeB, nuA: s.nuA, nuB: s.nuB, T: s.T, V: s.V, fiksacija: s.fiksacija, fiksetaisP: s.fiksetaisP, darbojas: s.darbojas });
    setIzvadi(aprekinatIzvadus(s));
  }, []);

  const izmainitParam = useCallback((atjaunot: (s: GazesStavoklis) => void) => {
    const s = stRef.current;
    atjaunot(s);
    if (s.fiksacija === 'p') {
      const nu = s.nuA + s.nuB;
      const rawV = ((nu * R_GAZE * s.T) / (s.fiksetaisP * 1000)) * 1000;
      if (rawV < V_MIN) { s.V = V_MIN; setBridinajums(`Virzulis sasniedza minimālo tilpumu (${V_MIN} L).`); }
      else if (rawV > V_IEVAD_MAX) { s.V = V_IEVAD_MAX; setBridinajums(`Virzulis sasniedza maksimālo tilpumu (${V_IEVAD_MAX} L).`); }
      else { s.V = Math.round(rawV * 10) / 10; setBridinajums(''); }
    } else setBridinajums('');
    sinhronizetDalinas(s);
    sinhUi();
  }, [sinhUi]);

  useEffect(() => {
    const cv = cvRef.current;
    const dCv = distRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const dCtx = dCv?.getContext('2d') || null;
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();
    let uiLaiks = 0;
    let W = 600;
    const H = 300;
    let dW = 600;
    const dH = 112;

    const fit = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(260, cv.parentElement?.clientWidth || 600);
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      cv.style.height = `${H}px`;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (dCv && dCtx && raditGrafiku) {
        dW = Math.max(260, dCv.parentElement?.clientWidth || W);
        dCv.width = Math.round(dW * d);
        dCv.height = Math.round(dH * d);
        dCv.style.height = `${dH}px`;
        dCtx.setTransform(d, 0, 0, d, 0, 0);
      }
    };

    const kadrs = (tagad: number) => {
      const dt = Math.min(0.05, (tagad - last) / 1000);
      last = tagad;
      if (stRef.current.darbojas) solisGazesFizika(stRef.current, dt);
      zimetGazeCilindru(ctx, W, H, stRef.current, krasasRef.current);
      if (dCtx && raditGrafiku) zimetAtrumuSadalijumu(dCtx, dW, dH, stRef.current, krasasRef.current);
      if (tagad - uiLaiks > 150) { uiLaiks = tagad; setIzvadi(aprekinatIzvadus(stRef.current)); }
      raf = requestAnimationFrame(kadrs);
    };

    fit();
    window.addEventListener('resize', fit);
    raf = requestAnimationFrame(kadrs);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  }, [raditGrafiku]);

  const uzPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stRef.current;
    if (s.fiksacija === 'V' || s.fiksacija === 'p' || !cvRef.current) return;
    const rect = cvRef.current.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const { virzulisX } = iegutCilindraIzkartojumu(rect.width, 300, s.V);
    const pad = e.pointerType === 'touch' ? 36 : 22;
    if (cx >= virzulisX - pad && cx <= virzulisX + 60) {
      e.preventDefault();
      s.velkVirzuli = true;
      cvRef.current.setPointerCapture(e.pointerId);
    }
  };

  const uzPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stRef.current;
    if (!s.velkVirzuli || !cvRef.current) return;
    const rect = cvRef.current.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const { x0, maxW, skalaV } = iegutCilindraIzkartojumu(rect.width, 300, s.V);
    const nakV = Math.min(skalaV, Math.max(V_MIN, Math.round(((cx - x0) / maxW) * skalaV)));
    izmainitParam((st) => { st.V = nakV; });
  };

  const uzPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stRef.current.velkVirzuli = false;
    if (cvRef.current?.hasPointerCapture(e.pointerId)) cvRef.current.releasePointerCapture(e.pointerId);
  };

  const paraugs = (tips: string) => {
    izmainitParam((s) => {
      if (tips === 'stp') { s.fiksacija = 'none'; s.nuA = 0; s.nuB = 1; s.gazeB = 'n2'; s.T = 273; s.V = 22; }
      else if (tips === 'boyle') { s.fiksacija = 'T'; s.T = 300; s.V = 50; s.nuA = 2; s.nuB = 2; }
      else if (tips === 'charles') { s.nuA = 0; s.nuB = 5; s.T = 300; s.V = 40; s.fiksacija = 'p'; s.fiksetaisP = pasreizejaisSpiediensKPa(s); }
      else if (tips === 'he') { s.fiksacija = 'none'; s.nuA = 5; s.nuB = 0; s.T = 300; s.V = 50; }
      else { s.fiksacija = 'none'; s.gazeB = 'o2'; s.nuA = 0; s.nuB = 5; s.T = 300; s.V = 50; }
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <Karta>
            <KartasSaturs className="space-y-3 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {([['none', 'Brīvs'], ['V', 'Fiksēt V'], ['T', 'Fiksēt T'], ['p', 'Fiksēt p']] as const).map(([id, lbl]) => (
                    <Poga
                      key={id}
                      izmers="sm"
                      variants={uiSt.fiksacija === id ? 'default' : 'outline'}
                      onClick={() => izmainitParam((s) => { if (id === 'p') s.fiksetaisP = pasreizejaisSpiediensKPa(s); s.fiksacija = id; })}
                    >
                      {lbl}
                    </Poga>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <Poga variants="outline" izmers="sm" onClick={() => { stRef.current.darbojas = !stRef.current.darbojas; sinhUi(); }}>
                    {uiSt.darbojas ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {uiSt.darbojas ? 'Pauze' : 'Atsākt'}
                  </Poga>
                  <Poga variants="outline" izmers="sm" onClick={() => { stRef.current = izveidotSakumaStavokli(); setBridinajums(''); sinhUi(); }}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    No sākuma
                  </Poga>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-border bg-background/60">
                <canvas
                  ref={cvRef}
                  className="block w-full touch-none cursor-ew-resize"
                  onPointerDown={uzPointerDown}
                  onPointerMove={uzPointerMove}
                  onPointerUp={uzPointerUp}
                  onPointerCancel={uzPointerUp}
                />
              </div>
              {bridinajums ? <p className="rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs text-amber-400">{bridinajums}</p> : null}
              <p className="text-xs text-muted-foreground">Velc virzuli uz zīmējuma, lai mainītu tilpumu (1–10 000 L).</p>
            </KartasSaturs>
          </Karta>

          <Karta>
            <KartasSaturs className="space-y-2 pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">Molekulu ātrumu sadalījums (Maksvella līkne)</span>
                <Poga variants="outline" izmers="sm" onClick={() => setRaditGrafiku((r) => !r)}>
                  {raditGrafiku ? 'Paslēpt' : 'Rādīt'}
                </Poga>
              </div>
              {raditGrafiku ? <canvas ref={distRef} className="block w-full rounded-lg border border-border bg-background/40" /> : null}
            </KartasSaturs>
          </Karta>
        </div>

        <Karta>
          <KartasSaturs className="space-y-4 pt-5">
            <div className="space-y-2">
              <h3 className="text-base font-bold">Laboratorijas vadība</h3>
              <div className="flex flex-wrap gap-1.5">
                {[['stp', 'STP'], ['boyle', 'Boila (T=const)'], ['charles', 'Šarla (p=const)'], ['he', 'Tikai He'], ['o2', 'Tikai O₂']].map(([id, lbl]) => (
                  <Poga key={id} variants="outline" izmers="sm" onClick={() => paraugs(id)}>{lbl}</Poga>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-secondary/20 p-3">
              <div className="flex items-center justify-between text-xs"><Etikete>Gāze A: Hēlijs (He)</Etikete><span className="font-mono font-bold">{uiSt.nuA} mol</span></div>
              <div className="flex items-center gap-2">
                <Poga variants="outline" izmers="sm" onClick={() => izmainitParam((s) => { s.nuA = Math.max(0, s.nuA - 5); if (s.nuA + s.nuB === 0) s.nuA = 1; })}>−5</Poga>
                <Slidnis min={0} max={NU_MAX} step={1} value={[Math.min(NU_MAX, uiSt.nuA)]} onValueChange={([v]) => izmainitParam((s) => { s.nuA = v; if (s.nuA + s.nuB === 0) s.nuA = 1; })} className="flex-1" />
                <Poga variants="outline" izmers="sm" onClick={() => izmainitParam((s) => { s.nuA = Math.min(NU_IEVAD_MAX, s.nuA + 5); })}>+5</Poga>
                <Ievade className="h-8 w-20 text-right font-mono text-xs" value={String(uiSt.nuA)} onChange={(e) => { const x = parsetSkaitli(e.target.value); if (!Number.isNaN(x)) izmainitParam((s) => { s.nuA = Math.min(NU_IEVAD_MAX, Math.max(0, Math.round(x))); if (s.nuA + s.nuB === 0) s.nuA = 1; }); }} />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-secondary/20 p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <Izvele value={uiSt.gazeB} onValueChange={(v) => izmainitParam((s) => { s.gazeB = v as GazeBTips; })}>
                  <IzvelesPoga className="h-8 w-44 text-xs"><IzvelesVertiba /></IzvelesPoga>
                  <IzvelesSaturs>
                    <IzvelesElements value="o2">Gāze B: O₂ (i=5)</IzvelesElements>
                    <IzvelesElements value="n2">Gāze B: N₂ (i=5)</IzvelesElements>
                    <IzvelesElements value="co2">Gāze B: CO₂ (i=6)</IzvelesElements>
                  </IzvelesSaturs>
                </Izvele>
                <span className="font-mono font-bold">{uiSt.nuB} mol</span>
              </div>
              <div className="flex items-center gap-2">
                <Poga variants="outline" izmers="sm" onClick={() => izmainitParam((s) => { s.nuB = Math.max(0, s.nuB - 5); if (s.nuA + s.nuB === 0) s.nuB = 1; })}>−5</Poga>
                <Slidnis min={0} max={NU_MAX} step={1} value={[Math.min(NU_MAX, uiSt.nuB)]} onValueChange={([v]) => izmainitParam((s) => { s.nuB = v; if (s.nuA + s.nuB === 0) s.nuB = 1; })} className="flex-1" />
                <Poga variants="outline" izmers="sm" onClick={() => izmainitParam((s) => { s.nuB = Math.min(NU_IEVAD_MAX, s.nuB + 5); })}>+5</Poga>
                <Ievade className="h-8 w-20 text-right font-mono text-xs" value={String(uiSt.nuB)} onChange={(e) => { const x = parsetSkaitli(e.target.value); if (!Number.isNaN(x)) izmainitParam((s) => { s.nuB = Math.min(NU_IEVAD_MAX, Math.max(0, Math.round(x))); if (s.nuA + s.nuB === 0) s.nuB = 1; }); }} />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-secondary/20 p-3">
              <div className="flex items-center justify-between text-xs"><Etikete>Temperatūra T ({uiSt.T - 273} °C)</Etikete><span className="font-mono font-bold">{uiSt.T} K</span></div>
              <div className="flex items-center gap-2">
                <Poga variants="outline" izmers="sm" disabled={uiSt.fiksacija === 'T'} onClick={() => izmainitParam((s) => { s.T = Math.max(T_MIN, s.T - 100); })}>−100</Poga>
                <Slidnis min={T_MIN} max={T_MAX} step={10} disabled={uiSt.fiksacija === 'T'} value={[Math.min(T_MAX, uiSt.T)]} onValueChange={([v]) => izmainitParam((s) => { s.T = v; })} className="flex-1" />
                <Poga variants="outline" izmers="sm" disabled={uiSt.fiksacija === 'T'} onClick={() => izmainitParam((s) => { s.T = Math.min(T_IEVAD_MAX, s.T + 100); })}>+100</Poga>
                <Ievade className="h-8 w-20 text-right font-mono text-xs" disabled={uiSt.fiksacija === 'T'} value={String(uiSt.T)} onChange={(e) => { const x = parsetSkaitli(e.target.value); if (!Number.isNaN(x)) izmainitParam((s) => { s.T = Math.min(T_IEVAD_MAX, Math.max(T_MIN, Math.round(x))); }); }} />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-secondary/20 p-3">
              <div className="flex items-center justify-between text-xs"><Etikete>Tilpums V</Etikete><span className="font-mono font-bold">{uiSt.V} L</span></div>
              <div className="flex items-center gap-2">
                <Poga variants="outline" izmers="sm" disabled={uiSt.fiksacija === 'V' || uiSt.fiksacija === 'p'} onClick={() => izmainitParam((s) => { s.V = Math.max(V_MIN, s.V - 10); })}>−10</Poga>
                <Slidnis min={V_MIN} max={V_MAX} step={1} disabled={uiSt.fiksacija === 'V' || uiSt.fiksacija === 'p'} value={[Math.min(V_MAX, uiSt.V)]} onValueChange={([v]) => izmainitParam((s) => { s.V = v; })} className="flex-1" />
                <Poga variants="outline" izmers="sm" disabled={uiSt.fiksacija === 'V' || uiSt.fiksacija === 'p'} onClick={() => izmainitParam((s) => { s.V = Math.min(V_IEVAD_MAX, s.V + 10); })}>+10</Poga>
                <Ievade className="h-8 w-20 text-right font-mono text-xs" disabled={uiSt.fiksacija === 'V' || uiSt.fiksacija === 'p'} value={String(uiSt.V)} onChange={(e) => { const x = parsetSkaitli(e.target.value); if (!Number.isNaN(x)) izmainitParam((s) => { s.V = Math.min(V_IEVAD_MAX, Math.max(V_MIN, Math.round(x))); }); }} />
              </div>
            </div>
          </KartasSaturs>
        </Karta>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {izvadi.lasijumi.map(([l, v]) => (
          <Karta key={l}><KartasSaturs className="pt-4"><div className="text-xs text-muted-foreground">{l}</div><div className="mt-1 font-mono text-sm font-bold">{v}</div></KartasSaturs></Karta>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {izvadi.vienadojumi.map(([n, f, r]) => (
          <Karta key={n} className="bg-secondary/25"><KartasSaturs className="space-y-1 pt-4"><div className="text-xs text-muted-foreground">{n}</div><div className="font-mono text-sm font-bold text-primary">{f}</div><div className="font-mono text-xs">{r}</div></KartasSaturs></Karta>
        ))}
      </div>
    </div>
  );
}
