'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, Bot, ClipboardCheck, FlaskConical, Play } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';

const PAMATIESPEJAS = [
  {
    href: '/temas',
    nosaukums: 'Nodarbības',
    apraksts: '10 mācību tēmas no 8. līdz 12. klasei ar uzdevumiem, mini-eksperimentiem un pašpārbaudēm.',
    Ikona: BookOpen,
  },
  {
    href: '/simulacijas',
    nosaukums: 'Simulācijas',
    apraksts: '9 interaktīvas laboratorijas: brīvā krišana, kustība, maiņstrāva un līdzstrāva, ideālā gāze un viļņi.',
    Ikona: FlaskConical,
  },
  {
    href: '/uzdevumi',
    nosaukums: 'Testi un uzdevumi',
    apraksts: 'Trīs grūtības pakāpes ar taimeri, tēmu analīzi, kļūdu skaidrojumiem un dienas izaicinājumu.',
    Ikona: ClipboardCheck,
  },
  {
    href: '/skolotajs',
    nosaukums: 'Fizikas skolotājs',
    apraksts: 'Jautā latviešu valodā 3 sarežģītības līmeņos vai ielīmē teksta uzdevumu soli pa solim risinājumam.',
    Ikona: Bot,
  },
];

const SOLI_PAR_PHYSIX = [
  ['1. Izvēlies tēmu vai simulāciju', 'Sāc ar 8. klases fizikas pamatiem vai izmēģini brīvi pieejamās simulācijas uzreiz.'],
  ['2. Eksperimentē un rēķini', 'Velc moduļus elektriskajā ķēdē, maini gāzes parametrus vai pārbaudi formulas ar soli pa solim risinājumu.'],
  ['3. Krāj XP un seko progresam', 'Kārto testus, izpildi dienas uzdevumu un sinhronizē savus rezultātus savā kontā visās ierīcēs.'],
];

export function SakuSkats() {
  const { stavoklis, statuss } = izmantotLietotni();
  const atsaktAdrese = stavoklis.pedejaTema
    ? `/tema/${stavoklis.pedejaTema}/${stavoklis.pedejaisSolis}`
    : '/tema/ko-maca-fizika/0';

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-border shadow-xl">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[url('/assets/aistudio/wallpaper_3a24f2df.png')] bg-cover bg-center"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-[#000000]/92 via-[#4910bc]/55 to-[#1f48ff]/45" />
        <div className="relative z-10 flex flex-col gap-6 p-6 text-white sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <img src="/logo.svg" alt="Physix" className="h-11 w-11 rounded-xl shadow-md" />
            <Nozime variants="pro" className="border-white/25 bg-white/10 text-white">
              Latvijas skolām · 8.–12. klase
            </Nozime>
            {statuss?.premium ? <Nozime variants="good">Physix Pro aktīvs</Nozime> : null}
          </div>

          <div className="max-w-2xl space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Fizika, ko var redzēt, pārbaudīt un saprast.
            </h1>
            <p className="text-base text-slate-200 sm:text-lg">
              Interaktīvas simulācijas, soli pa solim nodarbības, formulu kalkulators un testi latviešu valodā —
              ērti gan telefonā, gan datorā.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Poga kaBerns izmers="lg">
              <Link href={atsaktAdrese}>
                <Play className="h-4 w-4" />
                {stavoklis.pedejaTema ? 'Turpināt mācīties' : 'Sākt mācības'}
              </Link>
            </Poga>
            <Poga kaBerns variants="outline" izmers="lg" className="border-white/25 bg-white/10 text-white hover:bg-white/20">
              <Link href="/simulacijas">
                Atvērt simulācijas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Poga>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {PAMATIESPEJAS.map(({ href, nosaukums, apraksts, Ikona }) => (
          <Link key={href} href={href} className="group block">
            <Karta className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/50">
              <KartasGalva className="flex-row items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Ikona className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <KartasVirsraksts>{nosaukums}</KartasVirsraksts>
                  <KartasApraksts>{apraksts}</KartasApraksts>
                </div>
              </KartasGalva>
            </Karta>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Kā tas darbojas</h2>
          <p className="text-sm text-muted-foreground">Skolēniem un skolotājiem paredzēta mācību vide.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {SOLI_PAR_PHYSIX.map(([virsraksts, teksts]) => (
            <Karta key={virsraksts}>
              <KartasGalva>
                <KartasVirsraksts className="text-base">{virsraksts}</KartasVirsraksts>
              </KartasGalva>
              <KartasSaturs>
                <p className="text-sm text-muted-foreground">{teksts}</p>
              </KartasSaturs>
            </Karta>
          ))}
        </div>
      </section>

      <Karta className="border-[#38b6ff]/30 bg-gradient-to-r from-[#1f48ff]/15 via-[#4910bc]/12 to-[#8f1eae]/15">
        <KartasSaturs className="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="text-lg font-bold">Gatavs visām 9 laboratorijām un testiem?</h3>
            <p className="text-sm text-muted-foreground">
              Izvēlies Physix Pro vai sāc bez maksas ar 1. tēmu un 4 simulācijām jau šodien.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Poga kaBerns>
              <Link href="/abonements">Apskatīt Physix Pro</Link>
            </Poga>
            <Poga kaBerns variants="outline">
              <Link href="/temas">Visas tēmas</Link>
            </Poga>
          </div>
        </KartasSaturs>
      </Karta>
    </div>
  );
}
