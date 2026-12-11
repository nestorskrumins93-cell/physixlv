'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { Slidnis } from '@/components/ui/slider';
import { parsetSkaitli } from '@/lib/aprekins';
import {
  KANVAS_SIMULACIJAS,
  type KanvasSimulacija,
  type SimKrasas,
  type SimParamVertibas,
  type SimStavoklis,
  stavoklisUzLaiku,
} from '@/lib/simulaciju-dzinejs';

function iegutKrasas(tumsais: boolean): SimKrasas {
  return tumsais
    ? {
        teksts: '#f8fafc',
        klusinats: '#94a3b8',
        akcents: '#38b6ff',
        akcents2: '#8f1eae',
        labs: '#22c55e',
        slikts: '#ef4444',
        bridinajums: '#f59e0b',
        mala: '#1f48ff',
      }
    : {
        teksts: '#000000',
        klusinats: '#4b5563',
        akcents: '#1f48ff',
        akcents2: '#4910bc',
        labs: '#16a34a',
        slikts: '#dc2626',
        bridinajums: '#d97706',
        mala: '#cbd5e1',
      };
}

function noklusejumaVertibas(sim: KanvasSimulacija): SimParamVertibas {
  const obj: SimParamVertibas = {};
  for (const p of sim.parametri) obj[p.id] = p.noklusejums;
  return obj;
}

export function SimulacijaKanva({ simId }: { simId: string }) {
  const { stavoklis: appStavoklis, atzimetKarogu } = izmantotLietotni();
  const sim = KANVAS_SIMULACIJAS[simId];
  const audeklsRef = useRef<HTMLCanvasElement | null>(null);
  const [vertibas, setVertibas] = useState<SimParamVertibas>(() => (sim ? noklusejumaVertibas(sim) : {}));
  const [darbojas, setDarbojas] = useState(true);
  const [laiksTeksts, setLaiksTeksts] = useState(0);
  const [lasijumi, setLasijumi] = useState<[string, string][]>([]);
  const [vienadojumi, setVienadojumi] = useState<[string, string, string][]>([]);

  const vertibasRef = useRef(vertibas);
  vertibasRef.current = vertibas;
  const darbojasRef = useRef(darbojas);
  darbojasRef.current = darbojas;
  const krasasRef = useRef(iegutKrasas(appStavoklis.tema === 'dark'));
  krasasRef.current = iegutKrasas(appStavoklis.tema === 'dark');

  const simStavoklisRef = useRef<SimStavoklis>(
    sim ? sim.atiestatit(noklusejumaVertibas(sim)) : { t: 0, pauze: 0, s: 0, v: 0, th: 0, w: 0 },
  );

  useEffect(() => {
    if (!sim) return;
    const sakne = noklusejumaVertibas(sim);
    setVertibas(sakne);
    vertibasRef.current = sakne;
    simStavoklisRef.current = sim.atiestatit(sakne);
    setDarbojas(true);
    setLaiksTeksts(0);
    setLasijumi(sim.lasit(sakne, simStavoklisRef.current));
    setVienadojumi(sim.vienadojumi(sakne, simStavoklisRef.current));
  }, [sim]);

  useEffect(() => {
    const cv = audeklsRef.current;
    if (!cv || !sim) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let pedejais = performance.now();
    let pedejaisUi = 0;
    let W = 640;
    const H = 300;

    const pielagot = () => {
      const w = cv.parentElement?.clientWidth || 640;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(260, w);
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      cv.style.height = `${H}px`;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      sim.zimet(ctx, W, H, vertibasRef.current, simStavoklisRef.current, krasasRef.current);
    };

    const kadrs = (tagad: number) => {
      const dt = Math.min(0.05, (tagad - pedejais) / 1000);
      pedejais = tagad;
      if (darbojasRef.current && !sim.statiska) {
        sim.solis(simStavoklisRef.current, vertibasRef.current, dt);
      }
      ctx.clearRect(0, 0, W, H);
      sim.zimet(ctx, W, H, vertibasRef.current, simStavoklisRef.current, krasasRef.current);
      if (tagad - pedejaisUi > 110) {
        pedejaisUi = tagad;
        setLaiksTeksts(Number(simStavoklisRef.current.t.toFixed(1)));
        setLasijumi(sim.lasit(vertibasRef.current, simStavoklisRef.current));
        setVienadojumi(sim.vienadojumi(vertibasRef.current, simStavoklisRef.current));
      }
      raf = requestAnimationFrame(kadrs);
    };

    pielagot();
    window.addEventListener('resize', pielagot);
    raf = requestAnimationFrame(kadrs);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', pielagot);
    };
  }, [sim]);

  const atjaunotParametru = (id: string, vertiba: number | string) => {
    if (!sim) return;
    const nak = { ...vertibasRef.current, [id]: vertiba };
    setVertibas(nak);
    vertibasRef.current = nak;
    simStavoklisRef.current = sim.atiestatit(nak);
    setLaiksTeksts(0);
    setLasijumi(sim.lasit(nak, simStavoklisRef.current));
    setVienadojumi(sim.vienadojumi(nak, simStavoklisRef.current));
    atzimetKarogu('calc', 5, 'aprēķins simulācijā');
  };

  const atiestatit = () => {
    if (!sim) return;
    simStavoklisRef.current = sim.atiestatit(vertibasRef.current);
    setDarbojas(true);
    setLaiksTeksts(0);
    setLasijumi(sim.lasit(vertibasRef.current, simStavoklisRef.current));
    setVienadojumi(sim.vienadojumi(vertibasRef.current, simStavoklisRef.current));
  };

  const laikaIestatijums = (s: number) => {
    if (!sim) return;
    setDarbojas(false);
    simStavoklisRef.current = stavoklisUzLaiku(sim, vertibasRef.current, s);
    setLaiksTeksts(s);
    setLasijumi(sim.lasit(vertibasRef.current, simStavoklisRef.current));
    setVienadojumi(sim.vienadojumi(vertibasRef.current, simStavoklisRef.current));
  };

  const paramKarte = useMemo(() => (sim ? sim.parametri : []), [sim]);
  if (!sim) return null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Karta>
          <KartasSaturs className="space-y-3 pt-5">
            {!sim.statiska ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">Laiks t = {laiksTeksts.toFixed(1)} s</span>
                <div className="flex gap-2">
                  <Poga variants="outline" izmers="sm" onClick={() => setDarbojas((d) => !d)}>
                    {darbojas ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {darbojas ? 'Pauze' : 'Atsākt'}
                  </Poga>
                  <Poga variants="outline" izmers="sm" onClick={atiestatit}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    No sākuma
                  </Poga>
                </div>
              </div>
            ) : null}

            <div className="overflow-hidden rounded-xl border border-border bg-background/60">
              <canvas ref={audeklsRef} className="block w-full" />
            </div>

            {!sim.bezLaika ? (
              <div className="space-y-1.5 rounded-xl border border-border bg-secondary/30 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Pārvietot laiku t</span>
                  <span className="font-mono font-semibold">{laiksTeksts.toFixed(1)} s</span>
                </div>
                <Slidnis
                  min={0}
                  max={60}
                  step={0.5}
                  value={[Math.min(60, laiksTeksts)]}
                  onValueChange={([v]) => laikaIestatijums(v)}
                />
              </div>
            ) : null}
          </KartasSaturs>
        </Karta>

        <Karta>
          <KartasSaturs className="space-y-4 pt-5">
            <h3 className="text-base font-bold">Parametri</h3>
            <div className="space-y-3">
              {paramKarte.map((p) => {
                const v = vertibas[p.id] ?? p.noklusejums;
                if (p.tips === 'select' && p.opcijas) {
                  return (
                    <div key={p.id} className="space-y-1.5">
                      <Etikete>{p.nosaukums}</Etikete>
                      <Izvele value={String(v)} onValueChange={(jauna) => atjaunotParametru(p.id, jauna)}>
                        <IzvelesPoga>
                          <IzvelesVertiba />
                        </IzvelesPoga>
                        <IzvelesSaturs>
                          {p.opcijas.map(([atsl, teksts]) => (
                            <IzvelesElements key={atsl} value={atsl}>
                              {teksts}
                            </IzvelesElements>
                          ))}
                        </IzvelesSaturs>
                      </Izvele>
                    </div>
                  );
                }
                const skaitlis = typeof v === 'number' ? v : Number(p.noklusejums);
                const slMin = p.min ?? 0;
                const slMax = Math.min(p.max ?? 100, Math.max(slMin + 50, skaitlis * 2));
                return (
                  <div key={p.id} className="space-y-1.5 rounded-xl border border-border bg-secondary/20 p-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Etikete className="text-xs">{p.nosaukums}</Etikete>
                      <span className="font-mono font-semibold text-primary">
                        {skaitlis} {p.vieniba}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Slidnis
                        min={slMin}
                        max={slMax}
                        step={p.solis ?? 1}
                        value={[Math.min(slMax, Math.max(slMin, skaitlis))]}
                        onValueChange={([jauns]) => atjaunotParametru(p.id, jauns)}
                        className="flex-1"
                      />
                      <Ievade
                        type="text"
                        inputMode="decimal"
                        aria-label={p.nosaukums}
                        className="h-8 w-24 text-right font-mono text-xs"
                        value={String(skaitlis)}
                        onChange={(e) => {
                          const x = parsetSkaitli(e.target.value);
                          if (!Number.isNaN(x)) {
                            const ierobezots = Math.min(p.max ?? 1e6, Math.max(p.min ?? 0, x));
                            atjaunotParametru(p.id, ierobezots);
                          }
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </KartasSaturs>
        </Karta>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {lasijumi.map(([nosaukums, vertiba]) => (
          <Karta key={nosaukums}>
            <KartasSaturs className="pt-4">
              <div className="text-xs text-muted-foreground">{nosaukums}</div>
              <div className="mt-1 font-mono text-base font-bold">{vertiba}</div>
            </KartasSaturs>
          </Karta>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {vienadojumi.map(([nosaukums, formula, aprekins]) => (
          <Karta key={nosaukums} className="bg-secondary/25">
            <KartasSaturs className="space-y-1 pt-4">
              <div className="text-xs font-medium text-muted-foreground">{nosaukums}</div>
              <div className="font-mono text-sm font-bold text-primary">{formula}</div>
              <div className="font-mono text-xs text-foreground/90">{aprekins}</div>
            </KartasSaturs>
          </Karta>
        ))}
      </div>
    </div>
  );
}
