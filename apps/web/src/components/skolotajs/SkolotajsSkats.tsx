'use client';

import { useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { analizet, formatetSkaitli, parsetSkaitli, rekinat } from '@/lib/aprekins';
import { atrastFormuluPadomu, atrastSkolotajaZinas } from '@/lib/skolotajs-dati';
import { cn } from '@/lib/utils';

interface SarunasZina {
  id: number;
  autors: 'skolotajs' | 'lietotajs';
  virsraksts?: string;
  teksts: string[];
}

interface PraktikasUzdevums {
  jautajums: string;
  atbilde: number;
  vieniba: string;
  skaidrojums: string;
}

const ATRA_IZVELE = [
  'Ķermenis un viela',
  'Mērvienības',
  'Ātrums',
  'Spēks',
  'Ideāla gāze',
  'Oma likums',
  'Visas formulas',
];

const LIMENU_POGAS = [
  { limenis: 1, nosaukums: '1. Īsi' },
  { limenis: 2, nosaukums: '2. Ar piemēru' },
  { limenis: 3, nosaukums: '3. Padziļināti' },
];

function generetPraktiku(): PraktikasUzdevums {
  const veidi = ['atrums', 'speks', 'darbs', 'jauda', 'oma'] as const;
  const tips = veidi[Math.floor(Math.random() * veidi.length)];
  const r = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

  if (tips === 'atrums') {
    const v = r(3, 20);
    const t = r(2, 10);
    return {
      jautajums: `Skolēns noskrien ${v * t} m ${t} s laikā ar nemainīgu ātrumu. Cik liels ir ātrums? (m/s)`,
      atbilde: v,
      vieniba: 'm/s',
      skaidrojums: `v = s / t = ${v * t} / ${t} = ${v} m/s`,
    };
  }
  if (tips === 'speks') {
    const m = r(2, 15);
    const a = r(2, 8);
    return {
      jautajums: `Ķermeņa masa ir ${m} kg, paātrinājums — ${a} m/s². Cik liels spēks darbojas? (N)`,
      atbilde: m * a,
      vieniba: 'N',
      skaidrojums: `F = m · a = ${m} · ${a} = ${m * a} N`,
    };
  }
  if (tips === 'darbs') {
    const f = r(5, 40);
    const s = r(2, 12);
    return {
      jautajums: `Ar spēku ${f} N pārvieto ķermeni ${s} m attālumā spēka virzienā. Cik liels darbs veikts? (J)`,
      atbilde: f * s,
      vieniba: 'J',
      skaidrojums: `A = F · s = ${f} · ${s} = ${f * s} J`,
    };
  }
  if (tips === 'jauda') {
    const p = r(20, 150);
    const t = r(2, 10);
    return {
      jautajums: `Darbs ${p * t} J veikts ${t} s laikā. Cik liela ir jauda? (W)`,
      atbilde: p,
      vieniba: 'W',
      skaidrojums: `P = A / t = ${p * t} / ${t} = ${p} W`,
    };
  }
  const res = r(2, 16);
  const strava = r(1, 6);
  return {
    jautajums: `Spriegums vadītāja galos ir ${res * strava} V, pretestība — ${res} Ω. Cik liela ir strāva? (A)`,
    atbilde: strava,
    vieniba: 'A',
    skaidrojums: `I = U / R = ${res * strava} / ${res} = ${strava} A`,
  };
}

function sagatavotAtbildi(teksts: string, limenis: number): { virsraksts: string; teksti: string[] } {
  const analize = analizet(teksts);
  const labakais = analize?.kandidati[0];
  if (labakais && (labakais.sakrit || (analize?.izvilktie.length || 0) >= 2)) {
    const rez = rekinat(labakais.formula.id, labakais.mekletais, labakais.ievadi);
    if (rez.ok) {
      return {
        virsraksts: `Uzdevuma risinājums · ${labakais.formula.nosaukums}`,
        teksti: rez.soli,
      };
    }
  }

  const formuluPadoms = atrastFormuluPadomu(teksts);
  const zinas = atrastSkolotajaZinas(teksts);
  if (zinas.length > 0) {
    const top = zinas[0].ieraksts;
    const ind = Math.min(Math.max(limenis, 1), 3);
    const rindkopas = top.limeni.slice(0, ind);
    if (formuluPadoms) rindkopas.push(`Atbilstošā formula: ${formuluPadoms}`);
    return { virsraksts: top.nosaukums, teksti: rindkopas };
  }

  if (formuluPadoms) {
    return { virsraksts: 'Formulas ieteikums', teksti: [`Pamēģini izmantot: ${formuluPadoms}`] };
  }

  return {
    virsraksts: 'Nesapratu līdz galam',
    teksti: [
      'Pajautā par konkrētu tēmu (piemēram, „kas ir ātrums?”, „Oma likums”, „ideāla gāze”) vai ieraksti teksta uzdevumu ar skaitļiem un mērvienībām (piem., „cik ātri brauc auto 120 m 6 s laikā?”).',
    ],
  };
}

export function SkolotajsSkats() {
  const { stavoklis, atjaunotStavokli, atzimetKarogu, pievienotXp } = izmantotLietotni();
  const [ievade, setIevade] = useState('');
  const [uzdevums, setUzdevums] = useState<PraktikasUzdevums | null>(null);
  const [saruna, setSaruna] = useState<SarunasZina[]>([
    {
      id: 1,
      autors: 'skolotajs',
      virsraksts: 'Sveiks! Esmu tavs bezsaistes fizikas skolotājs.',
      teksts: [
        'Uzdod jebkuru jautājumu par fiziku, ieraksti teksta uzdevumu ar skaitļiem vai nospied „Iedod uzdevumu”, lai patrenētos.',
      ],
    },
  ]);

  const pievienotZinu = (autors: 'skolotajs' | 'lietotajs', teksts: string[], virsraksts?: string) => {
    setSaruna((iepr) => [...iepr, { id: Date.now() + Math.random(), autors, teksts, virsraksts }]);
  };

  const sutitJautajumu = (teksts: string) => {
    const tirs = teksts.trim();
    if (!tirs) return;
    pievienotZinu('lietotajs', [tirs]);
    setIevade('');
    atzimetKarogu('tutor', 5, 'skolotājs');

    if (uzdevums) {
      const sk = parsetSkaitli(tirs);
      if (!Number.isNaN(sk)) {
        const pareizi = Math.abs(sk - uzdevums.atbilde) <= Math.max(Math.abs(uzdevums.atbilde) * 0.01, 1e-9);
        if (pareizi) {
          pievienotXp(5, 'uzdevums');
          atjaunotStavokli((st) => ({ ...st, atrisinati: st.atrisinati + 1 }));
          pievienotZinu('skolotajs', [`Pareizi! ${uzdevums.skaidrojums}`], 'Lieliski! +5 XP');
          setUzdevums(null);
          return;
        }
        pievienotZinu(
          'skolotajs',
          [`Tavs skaitlis (${formatetSkaitli(sk)}) nesakrīt ar pareizo atbildi. Mēģini vēlreiz vai uzdod jautājumu!`],
          'Pārbaudi aprēķinu',
        );
        return;
      }
    }

    const atbilde = sagatavotAtbildi(tirs, stavoklis.skolotajaLimenis);
    pievienotZinu('skolotajs', atbilde.teksti, atbilde.virsraksts);
  };

  const dotUzdevumu = () => {
    const jauns = generetPraktiku();
    setUzdevums(jauns);
    pievienotZinu('skolotajs', [jauns.jautajums, 'Ieraksti atbildi kā skaitli!'], 'Uzdevums treniņam');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Fizikas skolotājs</h1>
          <p className="text-sm text-muted-foreground">
            Bezsaistes palīgs: skaidrojumi 3 līmeņos un automātisks teksta uzdevumu risinātājs.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LIMENU_POGAS.map((p) => (
            <Poga
              key={p.limenis}
              izmers="sm"
              variants={stavoklis.skolotajaLimenis === p.limenis ? 'default' : 'outline'}
              onClick={() => atjaunotStavokli((st) => ({ ...st, skolotajaLimenis: p.limenis }))}
            >
              {p.nosaukums}
            </Poga>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {ATRA_IZVELE.map((t) => (
          <Poga key={t} variants="outline" izmers="sm" onClick={() => sutitJautajumu(t)}>
            {t}
          </Poga>
        ))}
        <Poga variants="secondary" izmers="sm" onClick={dotUzdevumu}>
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Iedod uzdevumu
        </Poga>
      </div>

      <Karta>
        <KartasSaturs className="space-y-4 pt-5">
          <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
            {saruna.map((z) => (
              <div
                key={z.id}
                className={cn(
                  'flex gap-3 rounded-xl border p-3.5 text-sm',
                  z.autors === 'lietotajs'
                    ? 'ml-auto max-w-xl border-primary/30 bg-primary/10'
                    : 'max-w-2xl border-border bg-secondary/40',
                )}
              >
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-background/80 text-primary">
                  {z.autors === 'skolotajs' ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div className="space-y-1.5">
                  {z.virsraksts ? (
                    <div className="flex flex-wrap items-center gap-2 font-bold">
                      <span>{z.virsraksts}</span>
                      {z.autors === 'skolotajs' ? (
                        <Nozime variants="secondary" className="text-[10px]">
                          {stavoklis.skolotajaLimenis}. līmenis
                        </Nozime>
                      ) : null}
                    </div>
                  ) : null}
                  {z.teksts.map((r, i) => (
                    <p key={i} className="leading-relaxed text-foreground/90">
                      {r}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sutitJautajumu(ievade);
            }}
            className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row"
          >
            <Ievade
              value={ievade}
              onChange={(e) => setIevade(e.target.value)}
              placeholder={
                uzdevums
                  ? `Ieraksti atbildi (${uzdevums.vieniba}) vai uzdod jautājumu...`
                  : 'Uzdod jautājumu vai ielīmē fizikas uzdevumu...'
              }
            />
            <Poga type="submit" className="shrink-0">
              <Send className="h-4 w-4" />
              Sūtīt
            </Poga>
          </form>
        </KartasSaturs>
      </Karta>
    </div>
  );
}
