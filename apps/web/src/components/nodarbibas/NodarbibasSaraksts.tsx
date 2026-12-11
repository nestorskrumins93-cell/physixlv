'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Lock, RefreshCw, Sparkles } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { ProgresaJosla } from '@/components/ui/progress';
import { Cilnes, CilnesPoga, CilnuSaraksts } from '@/components/ui/tabs';
import { apiPieprasijums } from '@/lib/api-klients';
import { KLASES_SADALAS, type SkolasKlase, type TemaKopsavilkums } from '@/lib/tipi';
import { cn } from '@/lib/utils';

const URL_KLASES: Record<string, SkolasKlase> = {
  '8': '8. klase',
  '9': '9. klase',
  '10-12': '10.–12. klase',
};

export function NodarbibasSaraksts({ sakumaKlase }: { sakumaKlase?: string }) {
  const { stavoklis, lietotajs, statuss } = izmantotLietotni();
  const [izveletaKlase, setIzveletaKlase] = useState<string>(sakumaKlase && URL_KLASES[sakumaKlase] ? URL_KLASES[sakumaKlase] : 'visas');
  const [temas, setTemas] = useState<TemaKopsavilkums[]>([]);
  const [ielade, setIelade] = useState(true);
  const [kluda, setKluda] = useState<string | null>(null);

  const ieladetTemas = useCallback(async () => {
    setIelade(true);
    setKluda(null);
    const atb = await apiPieprasijums<TemaKopsavilkums[]>('/api/nodarbibas/temas');
    if (atb.ok && atb.dati) {
      setTemas(atb.dati);
    } else {
      setKluda(atb.kluda || 'Neizdevās ielādēt nodarbības.');
    }
    setIelade(false);
  }, []);

  useEffect(() => {
    void ieladetTemas();
  }, [ieladetTemas, lietotajs]);

  const filtretas = izveletaKlase === 'visas' ? temas : temas.filter((t) => t.klase === izveletaKlase);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Nodarbības</h1>
        <p className="text-sm text-muted-foreground">
          Sakārtotas pa klasēm no 8. līdz 12. klasei. 1. tēma ir pilnībā bez maksas, pārējām tēmām pieejams bezmaksas ievads.
        </p>
      </div>

      <Cilnes value={izveletaKlase} onValueChange={setIzveletaKlase}>
        <CilnuSaraksts>
          <CilnesPoga value="visas">Visas klases ({temas.length})</CilnesPoga>
          {KLASES_SADALAS.map((k) => (
            <CilnesPoga key={k.id} value={k.id}>
              {k.nosaukums}
            </CilnesPoga>
          ))}
        </CilnuSaraksts>
      </Cilnes>

      {izveletaKlase !== 'visas' ? (
        <p className="text-sm text-muted-foreground">
          {KLASES_SADALAS.find((k) => k.id === izveletaKlase)?.apraksts}
        </p>
      ) : null}

      {ielade ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-xl border border-border bg-card/50" />
          ))}
        </div>
      ) : kluda ? (
        <Karta className="border-destructive/40">
          <KartasSaturs className="flex flex-col items-start gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-destructive">{kluda}</p>
            <Poga variants="outline" izmers="sm" onClick={() => void ieladetTemas()}>
              <RefreshCw className="h-4 w-4" />
              Mēģināt vēlreiz
            </Poga>
          </KartasSaturs>
        </Karta>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtretas.map((tema) => {
            const redzetoSkaits = Object.keys(stavoklis.temasRedzetas[tema.id] || {}).length;
            const proc = Math.round((redzetoSkaits / Math.max(1, tema.soluSkaits)) * 100);
            const pabeigta = stavoklis.pabeigtas.includes(tema.id);
            const proAktivs = Boolean(statuss?.premium);

            return (
              <Link key={tema.id} href={`/tema/${tema.id}`} className="group block">
                <Karta className="flex h-full flex-col justify-between transition-all group-hover:-translate-y-0.5 group-hover:border-primary/50">
                  <KartasGalva>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <BookOpen className="h-3.5 w-3.5 text-primary" />
                        Tēma {tema.nr} · {tema.klase}
                      </span>
                      {pabeigta ? (
                        <Nozime variants="good">
                          <CheckCircle2 className="h-3 w-3" />
                          Pabeigta
                        </Nozime>
                      ) : tema.pilnigiBriva || proAktivs ? (
                        <Nozime variants="good">Pilna piekļuve</Nozime>
                      ) : (
                        <Nozime variants="pro">
                          <Lock className="h-3 w-3" />
                          Ievads bez maksas
                        </Nozime>
                      )}
                    </div>
                    <KartasVirsraksts className="pt-1">{tema.nosaukums}</KartasVirsraksts>
                    <KartasApraksts>{tema.apraksts}</KartasApraksts>
                  </KartasGalva>

                  <KartasSaturs className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{tema.sadala}</span>
                      <span>
                        {redzetoSkaits} / {tema.soluSkaits} soļi
                      </span>
                    </div>
                    <ProgresaJosla vertiba={proc} />
                  </KartasSaturs>
                </Karta>
              </Link>
            );
          })}

          <Karta className={cn('border-dashed opacity-80')}>
            <KartasGalva>
              <Nozime variants="secondary" className="w-fit">
                <Sparkles className="h-3 w-3" />
                Drīzumā
              </Nozime>
              <KartasVirsraksts className="pt-1">Atomu un kodolfizika</KartasVirsraksts>
              <KartasApraksts>
                Radioaktivitāte, kodolreakcijas un elementārdaļiņas — top sadarbībā ar Latvijas fizikas skolotājiem.
              </KartasApraksts>
            </KartasGalva>
          </Karta>
        </div>
      )}
    </div>
  );
}
