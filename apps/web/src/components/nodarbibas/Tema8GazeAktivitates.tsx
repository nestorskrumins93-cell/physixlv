'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { GazeSim } from '@/components/simulacijas/GazeSim';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { formatetSkaitli, parsetSkaitli } from '@/lib/aprekins';
import { AVOGADRO, R_GAZE, zinatniskiGaze } from '@/lib/gaze-zimesana';
import { cn } from '@/lib/utils';

const T8_TESTS = [
  { j: 'Kad reālo gāzi var uzskatīt par ideālu?', v: ['Kad tā ir reta (zems spiediens) un karsta', 'Kad tā ir blīva un auksta', 'Kad tā ir sašķidrināta', 'Kad molekulas stipri pievelk viena otru'], s: 'Ideālas gāzes modelī molekulas nepievelkas — tas der retai un karstai gāzei.' },
  { j: 'Kā aprēķina vielas daudzumu ν?', v: ['ν = m / M', 'ν = M / m', 'ν = m · M', 'ν = N · N_A'], s: 'Vielas daudzums ir masa dalīta ar molmasu: ν = m / M.' },
  { j: 'Kurš no šiem ir ideālas gāzes stāvokļa vienādojums?', v: ['pV = νRT', 'p = νRT·V', 'V = pνRT', 'pT = νRV'], s: 'Stāvokļa vienādojums saista spiedienu, tilpumu, temperatūru un daudzumu.' },
  { j: 'No kā atkarīga ideālas gāzes iekšējā enerģija?', v: ['No temperatūras un gāzes daudzuma', 'No tilpuma un spiediena', 'Tikai no tilpuma', 'No molekulu pievilkšanās'], s: 'Ideālai gāzei U ir tikai kinētiskā enerģija — atkarīga no T un ν.' },
  { j: 'Cik brīvības pakāpju ir divatomu gāzei (piem., O₂)?', v: ['5', '3', '6', '2'], s: 'Divatomu gāzei i = 5: 3 translācijas un 2 rotācijas.' },
  { j: 'Gāzi izotermiski saspiež. Kas notiek ar ideālas gāzes iekšējo enerģiju?', v: ['Nemainās', 'Palielinās', 'Samazinās', 'Kļūst nulle'], s: 'Izotermiskā procesā T nemainās, tāpēc U arī nemainās.' },
  { j: '27 °C pārvērsti kelvinos ir:', v: ['300 K', '246 K', '273 K', '327 K'], s: 'T = t + 273 = 27 + 273 = 300 K.' },
  { j: '2 mol vienatomu gāzes pie 300 K iekšējā enerģija U (R = 8,314) ir aptuveni:', v: ['7483 J', '2494 J', '4988 J', '12471 J'], s: 'U = (3/2)·νRT = 1,5 · 2 · 8,314 · 300 ≈ 7483 J.' },
];

export function Tema8GazeAktivitates({ kods }: { kods: string }) {
  switch (kods) {
    case 't8:modelis': return <GazesModelis />;
    case 't8:konstantes': return <KonstantesKalk />;
    case 't8:si': return <SiParveidotaji />;
    case 't8:stavoklis': return <StavoklaVienadojums />;
    case 't8:energija': return <GazesEnergija />;
    case 't8:pakapes': return <BrivibasPakapes />;
    case 't8:formulas': return <EnergijasFormulas />;
    case 't8:izaicinajumi': return <GazeIzaicinajumi />;
    case 't8:tests': return <Tema8Tests />;
    case 't8:kopsavilkums': return <Tema8Kopsavilkums />;
    default: return null;
  }
}

function GazesModelis() {
  const [sp, setSp] = useState<'zems' | 'augsts'>('zems');
  const [temp, setTemp] = useState<'karsta' | 'auksta'>('karsta');
  const ideala = sp === 'zems' && temp === 'karsta';
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Gāzes modelis</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ['Ideāla gāze', 'Molekulas ir punkti, kas nepievelkas un tikai elastīgi atsitas.'],
          ['Haotiska kustība', 'Molekulas skrien visos virzienos ar dažādu ātrumu.'],
          ['Spiediens p', 'Molekulu sitieni pret trauka sieniņām (Pa).'],
          ['Koncentrācija n', 'Molekulu skaits tilpuma vienībā: n = N / V.'],
          ['Elastīga sadursme', 'Pēc sadursmes enerģija nepazūd.'],
        ].map(([v, a]) => <Karta key={v}><KartasSaturs className="pt-4"><h3 className="font-bold text-sm">{v}</h3><p className="mt-1 text-xs text-muted-foreground">{a}</p></KartasSaturs></Karta>)}
      </div>
      <Karta><KartasSaturs className="space-y-3 pt-5">
        <h3 className="font-bold">Kad reālā gāze uzvedas kā ideāla?</h3>
        <div className="flex flex-wrap gap-3 text-sm">
          <div className="flex items-center gap-1.5"><span>Spiediens:</span>
            <Poga izmers="sm" variants={sp === 'zems' ? 'default' : 'outline'} onClick={() => setSp('zems')}>zems (reta)</Poga>
            <Poga izmers="sm" variants={sp === 'augsts' ? 'default' : 'outline'} onClick={() => setSp('augsts')}>augsts (blīva)</Poga>
          </div>
          <div className="flex items-center gap-1.5"><span>Temperatūra:</span>
            <Poga izmers="sm" variants={temp === 'karsta' ? 'default' : 'outline'} onClick={() => setTemp('karsta')}>karsta</Poga>
            <Poga izmers="sm" variants={temp === 'auksta' ? 'default' : 'outline'} onClick={() => setTemp('auksta')}>auksta</Poga>
          </div>
        </div>
        <p className={cn('text-sm font-medium', ideala ? 'text-emerald-400' : 'text-amber-400')}>
          {ideala ? '✓ Gāze ir reta un karsta — ideālās gāzes modelis der!' : '× Pie augsta spiediena vai zemas temperatūras molekulas pievelkas — modelis der sliktāk.'}
        </p>
      </KartasSaturs></Karta>
    </div>
  );
}

function KonstantesKalk() {
  const [molmasaG, setMolmasaG] = useState('32');
  const [masaG, setMasaG] = useState('64');
  const m = parsetSkaitli(masaG);
  const M = Number(molmasaG) / 1000;
  const nu = !Number.isNaN(m) && m >= 0 ? (m / 1000) / M : NaN;
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Lielumi un konstantes</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          ['Vielas daudzums ν', 'ν = m / M = N / N_A (mol)'],
          ['Avogadro skaitlis N_A', '6,022·10²³ mol⁻¹'],
          ['Bolcmana konstante k', '1,38·10⁻²³ J/K'],
          ['Gāzu konstante R', '8,314 J/(mol·K); R = k·N_A'],
        ].map(([k, v]) => <Karta key={k}><KartasSaturs className="pt-4"><div className="text-xs text-muted-foreground">{k}</div><div className="font-mono text-sm font-bold">{v}</div></KartasSaturs></Karta>)}
      </div>
      <Karta><KartasSaturs className="space-y-3 pt-5">
        <h3 className="font-bold">Vielas daudzuma kalkulators</h3>
        <div className="flex flex-wrap gap-3">
          <Izvele value={molmasaG} onValueChange={setMolmasaG}>
            <IzvelesPoga className="w-44"><IzvelesVertiba /></IzvelesPoga>
            <IzvelesSaturs>
              <IzvelesElements value="2">H₂ (2 g/mol)</IzvelesElements>
              <IzvelesElements value="4">He (4 g/mol)</IzvelesElements>
              <IzvelesElements value="28">N₂ (28 g/mol)</IzvelesElements>
              <IzvelesElements value="32">O₂ (32 g/mol)</IzvelesElements>
              <IzvelesElements value="44">CO₂ (44 g/mol)</IzvelesElements>
            </IzvelesSaturs>
          </Izvele>
          <Ievade className="w-40" value={masaG} onChange={(e) => setMasaG(e.target.value)} placeholder="Masa (g)" />
        </div>
        {Number.isFinite(nu) ? (
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg bg-secondary/40 p-2.5 text-xs"><div>Vielas daudzums ν</div><div className="font-mono font-bold">{formatetSkaitli(nu)} mol</div></div>
            <div className="rounded-lg bg-secondary/40 p-2.5 text-xs"><div>Molekulu skaits N</div><div className="font-mono font-bold">{zinatniskiGaze(nu * AVOGADRO)}</div></div>
            <div className="rounded-lg bg-secondary/40 p-2.5 text-xs"><div>Molekulas masa m₀</div><div className="font-mono font-bold">{zinatniskiGaze(M / AVOGADRO)} kg</div></div>
          </div>
        ) : null}
      </KartasSaturs></Karta>
    </div>
  );
}

function SiParveidotaji() {
  const [vertibas, setVertibas] = useState(['27', '10', '101.3', '32']);
  const konv: [string, string, (x: number) => number][] = [
    ['°C → K (T = t + 273)', 'K', (x) => x + 273],
    ['L → m³ (· 10⁻³)', 'm³', (x) => x * 1e-3],
    ['kPa → Pa (· 10³)', 'Pa', (x) => x * 1e3],
    ['g → kg (· 10⁻³)', 'kg', (x) => x * 1e-3],
  ];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Pārveidojumi SI vienībās</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {konv.map(([nos, vien, fn], i) => {
          const x = parsetSkaitli(vertibas[i]);
          return (
            <Karta key={nos}><KartasSaturs className="space-y-2 pt-4">
              <div className="text-sm font-bold">{nos}</div>
              <Ievade value={vertibas[i]} onChange={(e) => setVertibas((p) => p.map((v, idx) => (idx === i ? e.target.value : v)))} />
              <div className="font-mono text-base font-bold text-primary">{!Number.isNaN(x) ? `${formatetSkaitli(fn(x))} ${vien}` : '—'}</div>
            </KartasSaturs></Karta>
          );
        })}
      </div>
    </div>
  );
}

function GazeUzdevums({ tips }: { tips: 'p' | 'u' }) {
  const { atzimetKarogu } = izmantotLietotni();
  const [seed, setSeed] = useState(0);
  const [iev, setIev] = useState('');
  const [ok, setOk] = useState<boolean | null>(null);
  const uzd = useMemo(() => {
    const nu = [1, 2, 3][seed % 3];
    const T = [300, 400, 500][seed % 3];
    if (tips === 'p') {
      const V = [10, 20, 25][seed % 3];
      const atb = (nu * R_GAZE * T) / (V * 1e-3) / 1000;
      return { teksts: `ν = ${nu} mol, T = ${T} K, V = ${V} L. Aprēķini spiedienu p (kPa).`, atb, vien: 'kPa' };
    }
    const atb = 1.5 * nu * R_GAZE * T;
    return { teksts: `Hēlijs (i = 3), ν = ${nu} mol, T = ${T} K. Aprēķini iekšējo enerģiju U (J).`, atb, vien: 'J' };
  }, [seed, tips]);

  const parbaudit = () => {
    const x = parsetSkaitli(iev);
    if (Number.isNaN(x)) return;
    const pareizi = Math.abs(x - uzd.atb) <= Math.max(Math.abs(uzd.atb) * 0.02, 0.1);
    setOk(pareizi);
    if (pareizi) atzimetKarogu(`gaze:${tips}`, 5, 'gāzes uzdevums');
  };

  return (
    <Karta><KartasSaturs className="space-y-3 pt-5">
      <h3 className="font-bold">Aprēķina uzdevums</h3>
      <p className="text-sm">{uzd.teksts}</p>
      <div className="flex flex-wrap gap-2">
        <Ievade className="max-w-44" value={iev} onChange={(e) => setIev(e.target.value)} placeholder={`Atbilde (${uzd.vien})`} />
        <Poga onClick={parbaudit}>Pārbaudīt</Poga>
        <Poga variants="outline" onClick={() => { setSeed((s) => s + 1); setIev(''); setOk(null); }}>Jauns uzdevums</Poga>
      </div>
      {ok !== null ? (
        <p className={cn('text-sm font-medium', ok ? 'text-emerald-400' : 'text-destructive')}>
          {ok ? `✓ Pareizi! (${formatetSkaitli(uzd.atb)} ${uzd.vien})` : `× Pamēģini vēlreiz (pareizā: ${formatetSkaitli(uzd.atb)} ${uzd.vien})`}
        </p>
      ) : null}
    </KartasSaturs></Karta>
  );
}

function StavoklaVienadojums() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Stāvokļa vienādojums</h2>
      <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-center font-mono text-lg font-bold text-primary">
        pV = νRT = (m/M)·RT = N·k·T
      </div>
      <GazeSim />
      <GazeUzdevums tips="p" />
    </div>
  );
}

function GazesEnergija() {
  const [atb, setAtb] = useState<Record<number, boolean>>({});
  const apgalv: [string, boolean, string][] = [
    ['Gāzi izotermiski saspiež. Vai ideālas gāzes iekšējā enerģija mainās?', false, 'Izotermiskā procesā T nemainās, tāpēc ideālas gāzes U nemainās.'],
    ['Gāzi sasilda no 300 K līdz 600 K. Vai iekšējā enerģija palielinās?', true, 'U ∝ T — dubultojot T, dubultojas arī U.'],
    ['Ideālas gāzes tilpumu palielina pie nemainīgas T. Vai U mainās?', false, 'U ideālai gāzei nav atkarīga no tilpuma.'],
    ['Hēlija un skābekļa vidējā translācijas kinētiskā enerģija pie vienādas T ir vienāda.', true, 'Ē_k = (3/2)·k·T ir atkarīga tikai no temperatūras T.'],
  ];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Enerģija</h2>
      <div className="space-y-3">
        {apgalv.map(([t, p, sk], i) => (
          <Karta key={t}><KartasSaturs className="space-y-2 pt-4">
            <p className="text-sm font-medium">{t}</p>
            <div className="flex gap-2">
              <Poga izmers="sm" variants="outline" onClick={() => setAtb((x) => ({ ...x, [i]: true === p }))}>Patiesi</Poga>
              <Poga izmers="sm" variants="outline" onClick={() => setAtb((x) => ({ ...x, [i]: false === p }))}>Aplami</Poga>
            </div>
            {atb[i] !== undefined ? <p className={cn('text-xs', atb[i] ? 'text-emerald-400' : 'text-destructive')}>{atb[i] ? '✓ Pareizi! ' : '× Nē. '}{sk}</p> : null}
          </KartasSaturs></Karta>
        ))}
      </div>
    </div>
  );
}

function BrivibasPakapes() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Vienatomu un divatomu gāzes</h2>
      <p className="text-sm text-muted-foreground">Brīvības pakāpes i: vienatomu (He) i = 3, divatomu (O₂, N₂) i = 5, daudzatomu (CO₂) i = 6.</p>
      <GazeSim />
    </div>
  );
}

function EnergijasFormulas() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Iekšējās enerģijas formulas</h2>
      <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-center font-mono text-lg font-bold text-primary">
        U = (i/2)·ν·R·T = (i/2)·p·V · ΔU = (i/2)·ν·R·ΔT
      </div>
      <GazeUzdevums tips="u" />
    </div>
  );
}

function GazeIzaicinajumi() {
  const { atzimetKarogu } = izmantotLietotni();
  const [atverti, setAtverti] = useState<Record<number, boolean>>({});
  const uzd = [
    ['Dubulto temperatūru (piem., 300 → 600 K).', 'Spiediens un iekšējā enerģija abi dubultojas.'],
    ['Samazini tilpumu uz pusi pie nemainīgas T.', 'Spiediens dubultojas, bet iekšējā enerģija NEMAINĀS.'],
    ['Nomaini gāzi no He uz CO₂ pie vienas temperatūras.', 'Spiediens nemainās, bet U aug (i: 3 → 6).'],
  ];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Eksperimentē ar simulāciju</h2>
      <GazeSim />
      <div className="space-y-2.5">
        {uzd.map(([u, a], i) => (
          <Karta key={u}><KartasSaturs className="space-y-2 pt-4">
            <p className="text-sm font-medium">{i + 1}. {u}</p>
            <Poga izmers="sm" variants="outline" onClick={() => { setAtverti((p) => ({ ...p, [i]: !p[i] })); atzimetKarogu('gaze:izaicinajums', 5, 'izaicinājums'); }}>
              Parādīt atbildi
            </Poga>
            {atverti[i] ? <p className="text-xs text-emerald-300">{a}</p> : null}
          </KartasSaturs></Karta>
        ))}
      </div>
    </div>
  );
}

function Tema8Tests() {
  const { ierakstitTestu } = izmantotLietotni();
  const [izv, setIzv] = useState<Record<number, number>>({});
  const [iesniegts, setIesniegts] = useState(false);

  const iesniegt = () => {
    const ok = T8_TESTS.filter((_, i) => izv[i] === 0).length;
    setIesniegts(true);
    ierakstitTestu({ datums: new Date().toLocaleDateString('lv-LV'), nosaukums: 'Tēma 8: ideālā gāze', pareizi: ok, kopa: T8_TESTS.length, procenti: Math.round((ok / T8_TESTS.length) * 100) }, ok);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Pārbaudi sevi</h2>
      {T8_TESTS.map((q, idx) => (
        <Karta key={q.j}><KartasSaturs className="space-y-2.5 pt-5">
          <p className="font-semibold text-sm">{idx + 1}. {q.j}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.v.map((opt, oIdx) => (
              <button key={opt} type="button" disabled={iesniegts} onClick={() => setIzv((p) => ({ ...p, [idx]: oIdx }))}
                className={cn('rounded-lg border px-3 py-2 text-left text-sm cursor-pointer', izv[idx] === oIdx && !iesniegts && 'border-primary bg-primary/15', iesniegts && oIdx === 0 && 'border-emerald-500 bg-emerald-500/15', iesniegts && izv[idx] === oIdx && oIdx !== 0 && 'border-destructive bg-destructive/15')}>
                {opt}
              </button>
            ))}
          </div>
          {iesniegts ? <p className="text-xs text-muted-foreground">{q.s}</p> : null}
        </KartasSaturs></Karta>
      ))}
      <Poga onClick={iesniegt} disabled={iesniegts}>Iesniegt testu</Poga>
    </div>
  );
}

function Tema8Kopsavilkums() {
  const { stavoklis, pabeigtTemu } = izmantotLietotni();
  const done = stavoklis.pabeigtas.includes('ideala-gaze');
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Ko atcerēties</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          'Ideāla gāze: molekulas nepievelkas un elastīgi atsitas.',
          'Stāvokļa vienādojums: pV = νRT = NkT.',
          'Ideālas gāzes iekšējā enerģija U = (i/2)νRT nav atkarīga no V.',
          'Brīvības pakāpes: He (3), O₂ (5), CO₂ (6).',
        ].map((t) => <Karta key={t}><KartasSaturs className="pt-4 text-sm">{t}</KartasSaturs></Karta>)}
      </div>
      <div className="flex flex-wrap gap-3">
        {done ? <Nozime variants="good"><CheckCircle2 className="h-4 w-4" /> Tēma pabeigta</Nozime> : <Poga onClick={() => pabeigtTemu('ideala-gaze')}>✓ Pabeigt tēmu (+20 XP)</Poga>}
        <Poga kaBerns variants="outline"><Link href="/simulacijas/gaze">Atvērt gāzes simulāciju</Link></Poga>
      </div>
    </div>
  );
}
