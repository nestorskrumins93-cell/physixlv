'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Lock, RefreshCw } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { apiPieprasijums } from '@/lib/api-klients';
import type { SimulacijaMeta } from '@/lib/tipi';
import { cn } from '@/lib/utils';

export function SimulacijasSaraksts() {
  const { lietotajs } = izmantotLietotni();
  const [saraksts, setSaraksts] = useState<SimulacijaMeta[]>([]);
  const [ielade, setIelade] = useState(true);
  const [kluda, setKluda] = useState<string | null>(null);

  const ieladetSimulacijas = useCallback(async () => {
    setIelade(true);
    setKluda(null);
    const atb = await apiPieprasijums<SimulacijaMeta[]>('/api/nodarbibas/simulacijas');
    if (atb.ok && atb.dati) {
      setSaraksts(atb.dati);
    } else {
      setKluda(atb.kluda || 'Neizdevās ielādēt simulācijas.');
    }
    setIelade(false);
  }, []);

  useEffect(() => {
    void ieladetSimulacijas();
  }, [ieladetSimulacijas, lietotajs]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Fizikas simulācijas</h1>
        <p className="text-sm text-muted-foreground">
          Maini parametrus, velc moduļus un vēro likumsakarības reāllaikā.
        </p>
      </div>

      {ielade ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl border border-border bg-card/50" />
          ))}
        </div>
      ) : kluda ? (
        <Karta className="border-destructive/40">
          <KartasSaturs className="flex flex-col items-start gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-destructive">{kluda}</p>
            <Poga variants="outline" izmers="sm" onClick={() => void ieladetSimulacijas()}>
              <RefreshCw className="h-4 w-4" />
              Mēģināt vēlreiz
            </Poga>
          </KartasSaturs>
        </Karta>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saraksts.map((sim) => (
            <Link key={sim.id} href={`/simulacijas/${sim.id}`} className="group block">
              <Karta
                className={cn(
                  'h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/50',
                  sim.bloketa && 'border-[#8f1eae]/40',
                )}
              >
                <KartasGalva>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      {sim.ikona}
                    </span>
                    {sim.bloketa ? (
                      <Nozime variants="pro">
                        <Lock className="h-3 w-3" />
                        Physix Pro
                      </Nozime>
                    ) : (
                      <Nozime variants="good">
                        <CheckCircle2 className="h-3 w-3" />
                        Bezmaksas
                      </Nozime>
                    )}
                  </div>
                  <KartasVirsraksts className="pt-1">{sim.nosaukums}</KartasVirsraksts>
                  <KartasApraksts>{sim.apraksts}</KartasApraksts>
                </KartasGalva>
                <KartasSaturs>
                  <div className="rounded-lg border border-border bg-secondary/40 px-3 py-1.5 font-mono text-xs text-primary">
                    {sim.teorija}
                  </div>
                </KartasSaturs>
              </Karta>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
