'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Lock, RefreshCw } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { MaksasSiena } from '@/components/MaksasSiena';
import { StandartaSolis } from '@/components/nodarbibas/StandartaSolis';
import { Tema1Aktivitates } from '@/components/nodarbibas/Tema1Aktivitates';
import { Tema8GazeAktivitates } from '@/components/nodarbibas/Tema8GazeAktivitates';
import { Poga } from '@/components/ui/button';
import { apiPieprasijums } from '@/lib/api-klients';
import type { TemaDetalas } from '@/lib/tipi';
import { cn } from '@/lib/utils';

export function NodarbibaSkats({ temaId, sakumaSolis = 0 }: { temaId: string; sakumaSolis?: number }) {
  const { lietotajs, atvertSoli } = izmantotLietotni();
  const [tema, setTema] = useState<TemaDetalas | null>(null);
  const [ielade, setIelade] = useState(true);
  const [kluda, setKluda] = useState<string | null>(null);

  const ieladetTemu = useCallback(async () => {
    setIelade(true);
    setKluda(null);
    const atb = await apiPieprasijums<TemaDetalas>(`/api/nodarbibas/temas/${encodeURIComponent(temaId)}`);
    if (atb.ok && atb.dati) setTema(atb.dati);
    else setKluda(atb.kluda || 'Tēma nav atrasta.');
    setIelade(false);
  }, [temaId]);

  useEffect(() => {
    void ieladetTemu();
  }, [ieladetTemu, lietotajs]);

  const soluSkaits = tema?.soli.length || 0;
  const aktIndekss = Math.max(0, Math.min(Math.max(0, soluSkaits - 1), sakumaSolis));
  const aktivsSolis = tema?.soli[aktIndekss];

  useEffect(() => {
    if (tema && aktivsSolis && !aktivsSolis.blokets) {
      atvertSoli(tema.id, aktIndekss, `${tema.nosaukums}: ${aktivsSolis.nosaukums}`);
    }
  }, [tema, aktivsSolis, aktIndekss, atvertSoli]);

  if (ielade) return <div className="h-72 animate-pulse rounded-2xl border border-border bg-card/50" />;
  if (kluda || !tema || !aktivsSolis) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/40 bg-card p-4">
        <p className="text-sm text-destructive">{kluda || 'Tēma nav atrasta.'}</p>
        <Poga variants="outline" izmers="sm" onClick={() => void ieladetTemu()}>
          <RefreshCw className="h-4 w-4" />
          Mēģināt vēlreiz
        </Poga>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/temas" className="inline-flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Nodarbības
        </Link>
        <span>/</span>
        <span>{tema.klase}</span>
        <span>/</span>
        <span className="font-semibold text-foreground">{tema.nosaukums}</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {tema.nr}. {tema.nosaukums}
        </h1>
        <p className="text-sm text-muted-foreground">{tema.apraksts}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tema.soli.map((s) => {
          const akt = s.indekss === aktIndekss;
          return (
            <Link
              key={s.indekss}
              href={`/tema/${tema.id}/${s.indekss}`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                akt
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card/60 text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
              )}
            >
              <span>{s.indekss + 1}. {s.nosaukums}</span>
              {s.blokets ? <Lock className="h-3 w-3 opacity-75" /> : null}
            </Link>
          );
        })}
      </div>

      {aktivsSolis.blokets || !aktivsSolis.saturs ? (
        <MaksasSiena
          virsraksts={`Slēgts solis: ${aktivsSolis.nosaukums}`}
          apaksvirsraksts="Šīs tēmas ievadsoļi ir bez maksas, bet pilns nodarbības saturs ir pieejams ar Physix Pro."
        />
      ) : aktivsSolis.saturs.veids === 'ipasais' ? (
        aktivsSolis.saturs.kods.startsWith('t1:') ? (
          <Tema1Aktivitates kods={aktivsSolis.saturs.kods} />
        ) : (
          <Tema8GazeAktivitates kods={aktivsSolis.saturs.kods} />
        )
      ) : (
        <StandartaSolis
          temaId={tema.id}
          solisSaturs={aktivsSolis.saturs}
          irPedejais={aktIndekss === tema.soli.length - 1}
        />
      )}

      <div className="flex items-center justify-between border-t border-border pt-4">
        {aktIndekss > 0 ? (
          <Poga kaBerns variants="outline">
            <Link href={`/tema/${tema.id}/${aktIndekss - 1}`}>
              <ArrowLeft className="h-4 w-4" />
              Iepriekšējais solis
            </Link>
          </Poga>
        ) : (
          <span />
        )}
        {aktIndekss < tema.soli.length - 1 ? (
          <Poga kaBerns>
            <Link href={`/tema/${tema.id}/${aktIndekss + 1}`}>
              Nākamais solis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Poga>
        ) : null}
      </div>
    </div>
  );
}
