'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { MaksasSiena } from '@/components/MaksasSiena';
import { GazeSim } from '@/components/simulacijas/GazeSim';
import MainstravaSim from '@/components/simulacijas/MainstravaSim';
import { SimulacijaKanva } from '@/components/simulacijas/SimulacijaKanva';
import { Poga } from '@/components/ui/button';
import { apiPieprasijums } from '@/lib/api-klients';
import type { SimulacijaMeta } from '@/lib/tipi';

export function SimulacijaSkats({ id }: { id: string }) {
  const { lietotajs, atzimetKarogu } = izmantotLietotni();
  const normalizetsId = id === 'mainstrava' ? 'circuit' : id;
  const [sim, setSim] = useState<SimulacijaMeta | null>(null);
  const [bloketa, setBloketa] = useState(false);
  const [kluda, setKluda] = useState<string | null>(null);
  const [ielade, setIelade] = useState(true);

  const ieladetSimulaciju = useCallback(async () => {
    setIelade(true);
    setBloketa(false);
    setKluda(null);

    const atb = await apiPieprasijums<SimulacijaMeta>(`/api/nodarbibas/simulacijas/${encodeURIComponent(normalizetsId)}`);
    if (atb.statuss === 403) {
      setBloketa(true);
    } else if (atb.ok && atb.dati) {
      setSim(atb.dati);
      atzimetKarogu(`sim:${atb.dati.id}`, 5, 'simulācija');
    } else {
      setKluda(atb.kluda || 'Simulācija nav atrasta.');
    }
    setIelade(false);
  }, [normalizetsId, atzimetKarogu]);

  useEffect(() => {
    void ieladetSimulaciju();
  }, [ieladetSimulaciju, lietotajs]);

  return (
    <div className="space-y-5">
      <Poga kaBerns variants="ghost" izmers="sm">
        <Link href="/simulacijas">
          <ArrowLeft className="h-4 w-4" />
          Visas simulācijas
        </Link>
      </Poga>

      {ielade ? (
        <div className="h-80 animate-pulse rounded-2xl border border-border bg-card/50" />
      ) : bloketa ? (
        <MaksasSiena
          virsraksts="Slēgta simulācija"
          apaksvirsraksts="Četras pamata simulācijas ir pieejamas bez maksas. Pārējās interaktīvās laboratorijas ar formulām reāllaikā atbloķējamas ar Physix Pro."
        />
      ) : kluda || !sim ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/40 bg-card p-4">
          <p className="text-sm text-destructive">{kluda || 'Simulācija nav atrasta.'}</p>
          <Poga variants="outline" izmers="sm" onClick={() => void ieladetSimulaciju()}>
            <RefreshCw className="h-4 w-4" />
            Mēģināt vēlreiz
          </Poga>
        </div>
      ) : (
        <>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{sim.nosaukums}</h1>
            <p className="text-sm text-muted-foreground">{sim.apraksts}</p>
          </div>
          {sim.id === 'circuit' ? (
            <MainstravaSim />
          ) : sim.id === 'gaze' ? (
            <GazeSim />
          ) : (
            <SimulacijaKanva simId={sim.id} />
          )}
        </>
      )}
    </div>
  );
}
