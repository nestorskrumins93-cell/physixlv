'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, FlaskConical } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import type { StandartaSolisSaturs } from '@/lib/tipi';
import { cn } from '@/lib/utils';

export function StandartaSolis({
  temaId,
  solisSaturs,
  irPedejais,
}: {
  temaId: string;
  solisSaturs: StandartaSolisSaturs;
  irPedejais: boolean;
}) {
  const { stavoklis, pievienotXp, pabeigtTemu, ierakstitTagu } = izmantotLietotni();
  const [raditAtbildi, setRaditAtbildi] = useState(false);
  const [izveles, setIzveles] = useState<Record<number, number>>({});

  useEffect(() => {
    setRaditAtbildi(false);
    setIzveles({});
  }, [temaId, solisSaturs.nosaukums]);

  const pabeigta = stavoklis.pabeigtas.includes(temaId);

  const atbildetMini = (jIdx: number, optIdx: number, pareizs: number) => {
    if (izveles[jIdx] !== undefined) return;
    setIzveles((iepr) => ({ ...iepr, [jIdx]: optIdx }));
    const ok = optIdx === pareizs;
    ierakstitTagu(solisSaturs.nosaukums, ok);
    if (ok) pievienotXp(3, 'pareiza atbilde');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">{solisSaturs.nosaukums}</h2>
        {solisSaturs.sim ? (
          <Poga kaBerns variants="outline" izmers="sm">
            <Link href={`/simulacijas/${solisSaturs.sim.id}`}>
              <FlaskConical className="h-4 w-4 text-primary" />
              {solisSaturs.sim.etikete}
            </Link>
          </Poga>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {solisSaturs.slaidi.map((sl) => (
          <Karta key={sl.virsraksts}>
            <KartasSaturs className="space-y-2.5 pt-5">
              <h3 className="text-base font-bold">{sl.virsraksts}</h3>
              {sl.formula ? (
                <div className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 font-mono text-sm font-bold text-primary">
                  {sl.formula}
                </div>
              ) : null}
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {sl.teksts.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            </KartasSaturs>
          </Karta>
        ))}
      </div>

      <Karta className="border-primary/25">
        <KartasSaturs className="space-y-3 pt-5">
          <h3 className="text-base font-bold">Praktiskais uzdevums</h3>
          <p className="text-sm">{solisSaturs.uzdevums.teksts}</p>
          <Poga variants="outline" izmers="sm" onClick={() => setRaditAtbildi((r) => !r)}>
            {raditAtbildi ? 'Paslēpt risinājumu' : 'Parādīt risinājumu'}
          </Poga>
          {raditAtbildi ? (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
              {solisSaturs.uzdevums.atbilde}
            </div>
          ) : null}
        </KartasSaturs>
      </Karta>

      {solisSaturs.tests.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-lg font-bold">Pašpārbaude</h3>
          {solisSaturs.tests.map((q, jIdx) => {
            const izv = izveles[jIdx];
            const atbildets = izv !== undefined;
            return (
              <Karta key={q.j}>
                <KartasSaturs className="space-y-3 pt-5">
                  <p className="text-sm font-semibold">
                    {jIdx + 1}. {q.j}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.variants.map((v, oIdx) => (
                      <button
                        key={v}
                        type="button"
                        disabled={atbildets}
                        onClick={() => atbildetMini(jIdx, oIdx, q.pareizs)}
                        className={cn(
                          'rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer disabled:cursor-default',
                          !atbildets && 'border-border bg-secondary/30 hover:border-primary/50 hover:bg-secondary/60',
                          atbildets && oIdx === q.pareizs && 'border-emerald-500 bg-emerald-500/15 text-emerald-300 font-semibold',
                          atbildets && izv === oIdx && oIdx !== q.pareizs && 'border-destructive bg-destructive/15 text-destructive',
                        )}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  {atbildets ? (
                    <p className="text-xs text-muted-foreground">{q.skaidrojums}</p>
                  ) : null}
                </KartasSaturs>
              </Karta>
            );
          })}
        </div>
      ) : null}

      {irPedejais ? (
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {pabeigta ? (
            <Nozime variants="good" className="px-3 py-1.5 text-sm">
              <CheckCircle2 className="h-4 w-4" />
              Tēma pabeigta
            </Nozime>
          ) : (
            <Poga onClick={() => pabeigtTemu(temaId)}>
              <CheckCircle2 className="h-4 w-4" />
              Pabeigt tēmu (+20 XP)
            </Poga>
          )}
          <Poga kaBerns variants="outline">
            <Link href="/uzdevumi">
              Uz testiem
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Poga>
        </div>
      ) : null}
    </div>
  );
}
