'use client';

import Link from 'next/link';
import { Check, Diamond, Lock, User } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';

const PRO_IESPEJAS = [
  'Pilna piekļuve visām 10 mācību tēmām un soļiem',
  'Visas 9 interaktīvās fizikas simulācijas ar tiešsaistes formulām',
  'Vidējie un grūtie testi ar kļūdu analīzi',
  'Progresa saglabāšana mākonī visās ierīcēs',
];

export function MaksasSiena({
  virsraksts,
  apaksvirsraksts,
  prieksskatijums,
}: {
  virsraksts: string;
  apaksvirsraksts: string;
  prieksskatijums?: string;
}) {
  const { lietotajs } = izmantotLietotni();

  return (
    <Karta className="mx-auto max-w-xl border-[#8f1eae]/40 bg-gradient-to-b from-card via-[#4910bc]/10 to-[#8f1eae]/12 text-center">
      <KartasSaturs className="flex flex-col items-center gap-4 pt-8 pb-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8f1eae]/40 bg-[#4910bc]/20 text-[#38b6ff]">
          <Lock className="h-7 w-7" />
        </div>
        <Nozime variants="pro">Physix Pro</Nozime>
        <h2 className="text-2xl font-bold tracking-tight">{virsraksts}</h2>
        <p className="max-w-md text-sm text-muted-foreground">{apaksvirsraksts}</p>
        {prieksskatijums ? (
          <div className="rounded-lg border border-border bg-secondary/70 px-4 py-2 font-mono text-sm">
            {prieksskatijums}
          </div>
        ) : null}
        <ul className="w-full max-w-md space-y-2 rounded-xl border border-border/70 bg-background/40 p-4 text-left text-sm">
          {PRO_IESPEJAS.map((iespeja) => (
            <li key={iespeja} className="flex items-start gap-2.5 text-foreground/90">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>{iespeja}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Poga kaBerns>
            <Link href="/abonements">
              <Diamond className="h-4 w-4" />
              Atbloķēt ar Physix Pro
            </Link>
          </Poga>
          {!lietotajs ? (
            <Poga kaBerns variants="outline">
              <Link href="/konts">
                <User className="h-4 w-4" />
                Pieteikties kontā
              </Link>
            </Poga>
          ) : null}
        </div>
      </KartasSaturs>
    </Karta>
  );
}
