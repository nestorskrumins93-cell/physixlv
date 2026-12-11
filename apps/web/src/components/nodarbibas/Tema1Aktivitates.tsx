'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { formatetSkaitli, parsetSkaitli } from '@/lib/aprekins';
import { cn } from '@/lib/utils';

const SKIROSANAS_DATI: [string, string][] = [
  ['ledus gabals', 'ķermenis'], ['ledus', 'viela'], ['kušana', 'parādība'], ['glāze', 'ķermenis'],
  ['stikls', 'viela'], ['zibens', 'parādība'], ['ūdens', 'viela'], ['bumba', 'ķermenis'],
];

const ATBILSTIBAS_RINDAS: [string, string[]][] = [
  ['Bumba ripo lejup pa kalnu', ['mehānika']],
  ['Ledus kūst saulē', ['siltums']],
  ['Atbalss kalnos', ['skaņa']],
  ['Ēna uz sienas', ['gaisma']],
  ['Zibens debesīs', ['elektrība', 'gaisma', 'skaņa']],
  ['Kompasa adata rāda uz ziemeļiem', ['magnētisms']],
];

const NOZARES = ['mehānika', 'siltums', 'skaņa', 'gaisma', 'elektrība', 'magnētisms'];

const MERVIENIBU_RINDAS: [string, string, string][] = [
  ['Garums', 'metrs (m)', 'lineāls, mērlente'],
  ['Masa', 'kilograms (kg)', 'svari'],
  ['Laiks', 'sekunde (s)', 'hronometrs, pulkstenis'],
  ['Temperatūra', 'grāds pēc Celsija (°C)', 'termometrs'],
];

const T1_TESTS = [
  { j: 'Kā sauc priekšmetu, piemēram, bumbu vai galdu?', v: ['Fizikālais ķermenis', 'Viela', 'Fizikālā parādība', 'Fizikālais lielums'], s: 'Priekšmetu ar savu formu un izmēriem sauc par fizikālo ķermeni.' },
  { j: 'Kura fizikas nozare pēta atbalsi?', v: ['Skaņa', 'Gaisma', 'Magnētisms', 'Siltums'], s: 'Atbalss ir skaņas parādība — skaņa atstarojas no šķēršļa.' },
  { j: 'Kādā mērvienībā mēra masu?', v: ['Kilograms (kg)', 'Metrs (m)', 'Sekunde (s)', 'Grāds pēc Celsija (°C)'], s: 'Masas mērvienība ir kilograms.' },
  { j: 'Ar ko mēra temperatūru?', v: ['Termometrs', 'Svari', 'Lineāls', 'Hronometrs'], s: 'Temperatūru mēra ar termometru.' },
  { j: 'Ar ko sākas fizikālā pētīšana?', v: ['Novērojums', 'Secinājums', 'Eksperiments', 'Hipotēze'], s: 'Pētīšana sākas ar novērojumu: ko es redzu?' },
  { j: 'Starp 0 un 10 cm lineālam ir 100 iedaļas. Cik liela ir viena iedaļa?', v: ['0,1 cm jeb 1 mm', '1 cm', '0,01 cm', '10 mm'], s: '10 cm : 100 = 0,1 cm = 1 mm.' },
];

export function Tema1Aktivitates({ kods }: { kods: string }) {
  switch (kods) {
    case 't1:jautajumi': return <TrisJautajumi />;
    case 't1:skirosana': return <SkirosanasSpele />;
    case 't1:nozares': return <FizikasNozares />;
    case 't1:atbilstiba': return <KuraNozare />;
    case 't1:mervienibas': return <MervienibuSolis />;
    case 't1:lineals': return <LinealaSolis />;
    case 't1:metode': return <MetodesSolis />;
    case 't1:eksperiments': return <EksperimentsKrisana />;
    case 't1:tests': return <Tema1Tests />;
    case 't1:kopsavilkums': return <Tema1Kopsavilkums />;
    default: return null;
  }
}

function TrisJautajumi() {
  const [atverti, setAtverti] = useState<Record<number, boolean>>({});
  const qs = [
    ['Kāpēc zibeni redzam agrāk nekā dzirdam pērkonu?', 'Gaisma izplatās ap 300 000 km/s, skaņa tikai ap 340 m/s. Zibens uzplaiksnījums atnāk uzreiz, pērkons — vēlāk.'],
    ['Kāpēc ledus peld uz ūdens?', 'Ledus blīvums (ap 917 kg/m³) ir mazāks nekā ūdenim (1000 kg/m³).'],
    ['Kāpēc izmesta bumba krīt lejup?', 'Zeme pievelk visus ķermeņus — to sauc par smaguma spēku.'],
  ];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Trīs jautājumi</h2>
      <p className="text-sm text-muted-foreground">Fizika meklē atbildes uz tādiem jautājumiem. Vispirms pamēģini minēt!</p>
      <div className="grid gap-4 md:grid-cols-3">
        {qs.map(([j, a], i) => (
          <Karta key={j}><KartasSaturs className="space-y-3 pt-5">
            <h3 className="text-sm font-bold">{j}</h3>
            <textarea placeholder="Mans minējums…" className="min-h-20 w-full rounded-lg border border-input bg-background/60 p-2.5 text-sm" />
            <Poga izmers="sm" variants="outline" onClick={() => setAtverti((p) => ({ ...p, [i]: !p[i] }))}>
              {atverti[i] ? 'Paslēpt atbildi' : 'Rādīt atbildi'}
            </Poga>
            {atverti[i] ? <p className="rounded-lg bg-emerald-500/10 p-2.5 text-xs text-emerald-300">{a}</p> : null}
          </KartasSaturs></Karta>
        ))}
      </div>
    </div>
  );
}

function SkirosanasSpele() {
  const { atzimetKarogu } = izmantotLietotni();
  const [indekss, setIndekss] = useState(0);
  const [punkti, setPunkti] = useState(0);
  const [atbilde, setAtbilde] = useState<string | null>(null);
  const [saraksts, setSaraksts] = useState<[string, string][]>(() => SKIROSANAS_DATI);

  const saktNoJauna = () => {
    setSaraksts([...SKIROSANAS_DATI].sort(() => Math.random() - 0.5));
    setIndekss(0);
    setPunkti(0);
    setAtbilde(null);
  };

  const izveleties = (kat: string) => {
    if (atbilde !== null) return;
    setAtbilde(kat);
    if (kat === saraksts[indekss][1]) setPunkti((p) => p + 1);
  };

  const talak = () => {
    if (indekss + 1 >= saraksts.length && punkti >= 6) atzimetKarogu('sort', 5, 'šķirošana');
    setIndekss((i) => i + 1);
    setAtbilde(null);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Fizika pēta dabu</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {[
          ['Fizikālais ķermenis', 'Priekšmets ar savu formu un izmēriem.', 'galds, bumba, zīmulis'],
          ['Viela', 'Tas, no kā ķermenis ir veidots.', 'koks, dzelzs, ūdens'],
          ['Fizikālā parādība', 'Pārmaiņas, kas notiek dabā.', 'kušana, krišana, zibens'],
        ].map(([v, a, t]) => (
          <Karta key={v}><KartasSaturs className="space-y-1.5 pt-5"><h3 className="font-bold">{v}</h3><p className="text-xs text-muted-foreground">{a}</p><Nozime>{t}</Nozime></KartasSaturs></Karta>
        ))}
      </div>
      <Karta><KartasSaturs className="space-y-4 pt-5 text-center">
        <h3 className="font-bold">Spēle: ķermenis, viela vai parādība?</h3>
        {indekss >= saraksts.length ? (
          <div className="space-y-3">
            <div className="text-3xl font-extrabold">{punkti} / {saraksts.length}</div>
            <p className="text-sm text-muted-foreground">{punkti >= 6 ? 'Lieliski!' : 'Pamēģini vēlreiz.'}</p>
            <Poga onClick={saktNoJauna}>Spēlēt vēlreiz</Poga>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">{indekss + 1} / {saraksts.length}</div>
            <div className="text-2xl font-bold">{saraksts[indekss][0]}</div>
            <div className="flex flex-wrap justify-center gap-2">
              {['ķermenis', 'viela', 'parādība'].map((c) => (
                <Poga key={c} variants="outline" disabled={atbilde !== null} onClick={() => izveleties(c)}>{c}</Poga>
              ))}
            </div>
            {atbilde ? (
              <div className="space-y-2">
                <p className={atbilde === saraksts[indekss][1] ? 'text-emerald-400' : 'text-destructive'}>
                  {atbilde === saraksts[indekss][1] ? '✓ Pareizi!' : `× Nē — tas ir: ${saraksts[indekss][1]}`}
                </p>
                <Poga izmers="sm" onClick={talak}>Tālāk →</Poga>
              </div>
            ) : null}
          </div>
        )}
      </KartasSaturs></Karta>
    </div>
  );
}

function FizikasNozares() {
  const n = [
    ['Mehānika', 'Kustība un spēki', 'ripojoša bumba, krītošs ābols'],
    ['Siltums', 'Karsts un auksts', 'ledus kūst, ūdens vārās'],
    ['Skaņa', 'Skaņas izplatīšanās', 'atbalss, mūzika, pērkons'],
    ['Gaisma', 'Gaismas izplatīšanās', 'ēna, varavīksne, spogulis'],
    ['Elektrība', 'Lādiņi un strāva', 'zibens, baterija, spuldze'],
    ['Magnētisms', 'Magnēti un to lauks', 'kompass, magnēts uz ledusskapja'],
  ];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Fizikas nozares</h2>
      <p className="text-sm text-muted-foreground">Šīs sešas nozares ir pamats. Daudzas parādības pieder vairākām nozarēm — zibens ir gan elektrība, gan gaisma, gan skaņa.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {n.map(([v, a, t]) => (
          <Karta key={v}><KartasSaturs className="space-y-1.5 pt-5"><h3 className="font-bold">{v}</h3><p className="text-xs text-muted-foreground">{a}</p><Nozime>{t}</Nozime></KartasSaturs></Karta>
        ))}
      </div>
    </div>
  );
}

function KuraNozare() {
  const { atzimetKarogu } = izmantotLietotni();
  const [izv, setIzv] = useState<Record<number, string>>({});
  const [rez, setRez] = useState<number | null>(null);
  const parbaudit = () => {
    const ok = ATBILSTIBAS_RINDAS.filter((r, i) => r[1].includes(izv[i] || '')).length;
    setRez(ok);
    if (ok === ATBILSTIBAS_RINDAS.length) atzimetKarogu('pairs', 5, 'nozares');
  };
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Uzdevums: kura nozare?</h2>
      <div className="space-y-2.5">
        {ATBILSTIBAS_RINDAS.map(([teksts], i) => (
          <Karta key={teksts}><KartasSaturs className="flex flex-col justify-between gap-3 pt-4 sm:flex-row sm:items-center">
            <span className="text-sm font-medium">{i + 1}. {teksts}</span>
            <Izvele value={izv[i] || ''} onValueChange={(v) => setIzv((p) => ({ ...p, [i]: v }))}>
              <IzvelesPoga className="sm:w-48"><IzvelesVertiba placeholder="— izvēlies —" /></IzvelesPoga>
              <IzvelesSaturs>{NOZARES.map((z) => <IzvelesElements key={z} value={z}>{z}</IzvelesElements>)}</IzvelesSaturs>
            </Izvele>
          </KartasSaturs></Karta>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Poga onClick={parbaudit}>Pārbaudīt</Poga>
        {rez !== null ? <span className={rez === ATBILSTIBAS_RINDAS.length ? 'text-emerald-400 font-semibold text-sm' : 'text-sm text-muted-foreground'}>Pareizi: {rez} / {ATBILSTIBAS_RINDAS.length}</span> : null}
      </div>
    </div>
  );
}

function MervienibuSolis() {
  const { atzimetKarogu } = izmantotLietotni();
  const [izv, setIzv] = useState<Record<number, string>>({});
  const [rez, setRez] = useState<number | null>(null);
  const units = ['metrs (m)', 'kilograms (kg)', 'sekunde (s)', 'grāds pēc Celsija (°C)'];
  const parbaudit = () => {
    const ok = MERVIENIBU_RINDAS.filter((r, i) => izv[i] === r[1]).length;
    setRez(ok);
    if (ok === 4) atzimetKarogu('units', 5, 'mērvienības');
  };
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Fizikālie lielumi un mērvienības</h2>
      <p className="text-sm text-muted-foreground">Mērījuma rezultāts ir <strong>skaitlis un mērvienība</strong>, piemēram, l = 25 cm.</p>
      <Karta><KartasSaturs className="space-y-3 pt-5">
        {MERVIENIBU_RINDAS.map(([l, m, inst], i) => (
          <div key={l} className="flex flex-col justify-between gap-2 border-b border-border/60 pb-2.5 last:border-0 sm:flex-row sm:items-center">
            <div><span className="font-semibold text-sm">{l}</span> <span className="text-xs text-muted-foreground">({inst})</span></div>
            <Izvele value={izv[i] || ''} onValueChange={(v) => setIzv((p) => ({ ...p, [i]: v }))}>
              <IzvelesPoga className="sm:w-56"><IzvelesVertiba placeholder="— izvēlies mērvienību —" /></IzvelesPoga>
              <IzvelesSaturs>{units.map((u) => <IzvelesElements key={u} value={u}>{u}</IzvelesElements>)}</IzvelesSaturs>
            </Izvele>
            {rez !== null && izv[i] !== m ? <span className="text-xs text-destructive">Pareizi: {m}</span> : null}
          </div>
        ))}
        <div className="flex items-center gap-3 pt-1">
          <Poga onClick={parbaudit}>Pārbaudīt</Poga>
          {rez !== null ? <span className="text-sm font-semibold">{rez} / 4 pareizi</span> : null}
        </div>
      </KartasSaturs></Karta>
    </div>
  );
}

function LinealaSolis() {
  const { atzimetKarogu } = izmantotLietotni();
  const [garums, setGarums] = useState(4.3);
  const [ievade, setIevade] = useState('');
  const [paz, setPaz] = useState<{ ok: boolean; teksts: string } | null>(null);
  const px = 30 + garums * 70;

  const parbaudit = () => {
    const x = parsetSkaitli(ievade);
    if (Number.isNaN(x)) { setPaz({ ok: false, teksts: 'Ieraksti skaitli, piemēram, 4,3.' }); return; }
    if (Math.abs(x - garums) < 0.051) {
      setPaz({ ok: true, teksts: `✓ Pareizi! Garums l = ${formatetSkaitli(garums)} cm.` });
      atzimetKarogu('ruler', 5, 'lineāls');
    } else setPaz({ ok: false, teksts: '× Vēl ne. Skaties, pie kuras iedaļas beidzas zīmulis (viena iedaļa = 0,1 cm).' });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Kā nolasīt mērījumu?</h2>
      <p className="text-sm text-muted-foreground">Skalas iedaļas vērtība no 0 līdz 1 cm ar 10 iedaļām ir 0,1 cm = 1 mm.</p>
      <Karta><KartasSaturs className="space-y-4 pt-5">
        <svg viewBox="0 0 760 175" className="w-full text-foreground">
          <rect x="20" y="72" width="720" height="92" rx="8" fill="rgba(59,130,255,0.12)" stroke="currentColor" strokeOpacity="0.4" />
          {Array.from({ length: 101 }, (_, i) => {
            const x = 30 + i * 7;
            const h = i % 10 === 0 ? 30 : i % 5 === 0 ? 22 : 14;
            return (
              <g key={i}>
                <line x1={x} y1={72} x2={x} y2={72 + h} stroke="currentColor" strokeWidth={i % 10 === 0 ? 2 : 1} />
                {i % 10 === 0 ? <text x={x} y={124} textAnchor="middle" fontSize="15" fill="currentColor">{i / 10}</text> : null}
              </g>
            );
          })}
          <text x="740" y="150" textAnchor="end" fontSize="14" fill="currentColor">cm</text>
          <rect x="30" y="22" width={Math.max(10, px - 46)} height="30" fill="#f59e0b" />
          <polygon points={`${px - 16},22 ${px},37 ${px - 16},52`} fill="#fcd9a0" />
          <line x1={px} y1="52" x2={px} y2="72" stroke="#ef4444" strokeDasharray="3 3" />
        </svg>
        <div className="flex flex-wrap items-end gap-2">
          <Ievade className="max-w-44" inputMode="decimal" placeholder="piem., 4,3" value={ievade} onChange={(e) => setIevade(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && parbaudit()} />
          <Poga onClick={parbaudit}>Pārbaudīt</Poga>
          <Poga variants="outline" onClick={() => { setGarums(Math.round(Math.random() * 89 + 10) / 10); setIevade(''); setPaz(null); }}>Jauns zīmulis</Poga>
        </div>
        {paz ? <p className={cn('text-sm font-medium', paz.ok ? 'text-emerald-400' : 'text-destructive')}>{paz.teksts}</p> : null}
      </KartasSaturs></Karta>
    </div>
  );
}

function MetodesSolis() {
  const soli = [
    ['Novērojums', 'Ko es redzu?', 'Ledus peld uz ūdens.'],
    ['Hipotēze', 'Kā es domāju, kāpēc tā notiek?', 'Ledus ir vieglāks par tikpat daudz ūdens.'],
    ['Eksperiments', 'Pārbaude ar mērījumiem.', 'Nosver vienādus ledus un ūdens tilpumus.'],
    ['Secinājums', 'Vai hipotēze apstiprinājās?', 'Ledus blīvums ir mazāks nekā ūdens blīvums.'],
  ];
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Kā fiziķi pēta dabu</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {soli.map(([v, j, ex], idx) => (
          <Karta key={v}><KartasSaturs className="space-y-1 pt-5"><Nozime>{idx + 1}. solis</Nozime><h3 className="font-bold pt-1">{v}</h3><p className="text-sm">{j}</p><p className="text-xs text-muted-foreground">Piemērs: {ex}</p></KartasSaturs></Karta>
        ))}
      </div>
    </div>
  );
}

function EksperimentsKrisana() {
  const { atzimetKarogu } = izmantotLietotni();
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const [scen, setScen] = useState<'flat' | 'crumpled' | 'onbook'>('flat');
  const [prognoze, setPrognoze] = useState('');
  const [rez, setRez] = useState<{ b: number; p: number; why: string; ok: boolean } | null>(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    cv.width = 560; cv.height = 240;
    ctx.clearRect(0, 0, 560, 240);
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 210); ctx.lineTo(560, 210); ctx.stroke();
    ctx.fillStyle = '#a855f7'; ctx.fillRect((scen === 'onbook' ? 280 : 190) - 40, 32, 80, 14);
    ctx.fillStyle = '#f59e0b';
    if (scen === 'crumpled') { ctx.beginPath(); ctx.arc(360, 38, 9, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect((scen === 'onbook' ? 280 : 360) - 32, scen === 'onbook' ? 26 : 38, 64, 4);
  }, [scen]);

  const nomest = () => {
    const b = 0.64;
    const p = scen === 'flat' ? 1.85 : scen === 'crumpled' ? 0.69 : 0.64;
    const patiesiba = scen === 'flat' ? 'book' : 'same';
    const why = scen === 'flat' ? 'Plakano lapu stipri bremzē gaiss.' : scen === 'crumpled' ? 'Saburzītu lapu gaiss bremzē mazāk.' : 'Grāmata atgrūž gaisu, abi krīt kopā.';
    setRez({ b, p, why, ok: prognoze === patiesiba });
    atzimetKarogu('exp', 5, 'eksperiments');
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Mini-eksperiments: kas krīt ātrāk?</h2>
      <div className="flex flex-wrap gap-2">
        {([['flat', 'Plakana lapa un grāmata'], ['crumpled', 'Saburzīta lapa un grāmata'], ['onbook', 'Lapa uz grāmatas']] as const).map(([k, lbl]) => (
          <Poga key={k} izmers="sm" variants={scen === k ? 'default' : 'outline'} onClick={() => { setScen(k); setRez(null); }}>{lbl}</Poga>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Prognoze:</span>
        {[['book', 'Grāmata'], ['paper', 'Lapa'], ['same', 'Vienlaikus']].map(([id, lbl]) => (
          <Poga key={id} izmers="sm" variants={prognoze === id ? 'default' : 'outline'} onClick={() => setPrognoze(id)}>{lbl}</Poga>
        ))}
        <Poga izmers="sm" onClick={nomest}>↓ Nomest</Poga>
      </div>
      <Karta><KartasSaturs className="space-y-3 pt-4">
        <canvas ref={cvRef} className="w-full max-w-xl rounded-lg border border-border bg-background/50" />
        {rez ? (
          <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm">
            Grāmata nokrita pēc <strong>{formatetSkaitli(rez.b)} s</strong>{scen !== 'onbook' ? `, lapa — pēc ${formatetSkaitli(rez.p)} s` : ''}. {rez.why}{' '}
            {prognoze ? (rez.ok ? '✓ Prognoze bija pareiza!' : 'Prognoze nesakrita — tāpēc eksperimenti ir vērtīgi.') : ''}
          </div>
        ) : null}
      </KartasSaturs></Karta>
    </div>
  );
}

function Tema1Tests() {
  const { ierakstitTestu } = izmantotLietotni();
  const [izv, setIzv] = useState<Record<number, number>>({});
  const [iesniegts, setIesniegts] = useState(false);

  const iesniegt = () => {
    const ok = T1_TESTS.filter((_, i) => izv[i] === 0).length;
    const proc = Math.round((ok / T1_TESTS.length) * 100);
    setIesniegts(true);
    ierakstitTestu({ datums: new Date().toLocaleDateString('lv-LV'), nosaukums: 'Tēma 1: pašpārbaude', pareizi: ok, kopa: T1_TESTS.length, procenti: proc }, ok);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Pārbaudi sevi</h2>
      {T1_TESTS.map((q, idx) => (
        <Karta key={q.j}><KartasSaturs className="space-y-2.5 pt-5">
          <p className="font-semibold text-sm">{idx + 1}. {q.j}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.v.map((opt, oIdx) => (
              <button
                key={opt}
                type="button"
                disabled={iesniegts}
                onClick={() => setIzv((p) => ({ ...p, [idx]: oIdx }))}
                className={cn(
                  'rounded-lg border px-3 py-2 text-left text-sm cursor-pointer',
                  izv[idx] === oIdx && !iesniegts && 'border-primary bg-primary/15',
                  iesniegts && oIdx === 0 && 'border-emerald-500 bg-emerald-500/15',
                  iesniegts && izv[idx] === oIdx && oIdx !== 0 && 'border-destructive bg-destructive/15',
                )}
              >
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

function Tema1Kopsavilkums() {
  const { stavoklis, pabeigtTemu } = izmantotLietotni();
  const done = stavoklis.pabeigtas.includes('ko-maca-fizika');
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Ko atcerēties</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          'Fizika pēta dabas parādības un to likumus.',
          'Nozares: mehānika, siltums, skaņa, gaisma, elektrība, magnētisms.',
          'Lielumus mēra ar instrumentiem, un rezultātam vienmēr ir mērvienība.',
          'Zināšanas iegūst ar novērojumu, hipotēzi, eksperimentu un secinājumu.',
        ].map((t) => <Karta key={t}><KartasSaturs className="pt-4 text-sm">{t}</KartasSaturs></Karta>)}
      </div>
      <div className="flex flex-wrap gap-3">
        {done ? <Nozime variants="good"><CheckCircle2 className="h-4 w-4" /> Tēma pabeigta</Nozime> : <Poga onClick={() => pabeigtTemu('ko-maca-fizika')}>✓ Pabeigt tēmu (+20 XP)</Poga>}
        <Poga kaBerns variants="outline"><Link href="/tema/siltums">Nākamā tēma: Siltums →</Link></Poga>
        <Poga kaBerns variants="outline"><Link href="/simulacijas">Uz simulācijām</Link></Poga>
      </div>
    </div>
  );
}
