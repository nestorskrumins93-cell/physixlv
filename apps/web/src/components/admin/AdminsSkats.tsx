'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Shield, UserCheck, UserX } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { Tabula, TabulasGalva, TabulasKermenis, TabulasRinda, TabulasTd, TabulasTh } from '@/components/ui/table';
import { apiPieprasijums } from '@/lib/api-klients';
import type { AdminLietotajaRinda } from '@/lib/tipi';

interface AdminSarakstsAtbilde {
  ok: boolean;
  konfigurets: boolean;
  kolonnaEksiste: boolean;
  lietotaji: AdminLietotajaRinda[];
}

export function AdminsSkats() {
  const { lietotajs, statuss, ielade, raditPazinojumu } = izmantotLietotni();
  const [epasts, setEpasts] = useState('');
  const [menesi, setMenesi] = useState('1');
  const [dati, setDati] = useState<AdminSarakstsAtbilde | null>(null);
  const [gaida, setGaida] = useState(false);

  const ieladetSarakstu = useCallback(async () => {
    const r = await apiPieprasijums<AdminSarakstsAtbilde>('/api/lietotaji/admin/saraksts');
    if (r.ok && r.dati) setDati(r.dati);
    else raditPazinojumu(r.kluda || 'Neizdevās ielādēt lietotājus.', 'bad');
  }, [raditPazinojumu]);

  useEffect(() => {
    if (statuss?.admins) void ieladetSarakstu();
  }, [ieladetSarakstu, statuss?.admins]);

  const pieskirt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!epasts.trim()) return;
    setGaida(true);
    const r = await apiPieprasijums<{ ok: boolean }>('/api/lietotaji/admin/pieskirt', {
      metode: 'POST',
      kermenis: { epasts: epasts.trim(), menesi: Number(menesi) || 1 },
    });
    setGaida(false);
    if (!r.ok) {
      raditPazinojumu(r.kluda || 'Neizdevās piešķirt Pro piekļuvi.', 'bad');
      return;
    }
    raditPazinojumu(`Physix Pro piešķirts: ${epasts.trim()}`, 'good');
    setEpasts('');
    void ieladetSarakstu();
  };

  const atcelt = async (merkaEpasts: string) => {
    setGaida(true);
    const r = await apiPieprasijums<{ ok: boolean }>('/api/lietotaji/admin/atcelt', {
      metode: 'POST',
      kermenis: { epasts: merkaEpasts },
    });
    setGaida(false);
    if (!r.ok) {
      raditPazinojumu(r.kluda || 'Neizdevās atcelt Pro piekļuvi.', 'bad');
      return;
    }
    raditPazinojumu(`Physix Pro atcelts: ${merkaEpasts}`, 'info');
    void ieladetSarakstu();
  };

  if (ielade) return <p className="text-sm text-muted-foreground">Pārbauda piekļuvi…</p>;

  if (!lietotajs || !statuss?.admins) {
    return (
      <Karta className="max-w-lg">
        <KartasGalva>
          <KartasVirsraksts className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-destructive" />
            Piekļuve liegta
          </KartasVirsraksts>
          <KartasApraksts>Šī sadaļa ir pieejama tikai platformas administratoram.</KartasApraksts>
        </KartasGalva>
        <KartasSaturs>
          <Poga kaBerns variants="outline">
            <Link href={lietotajs ? '/' : '/konts'}>{lietotajs ? 'Atpakaļ uz sākumu' : 'Pieteikties kontā'}</Link>
          </Poga>
        </KartasSaturs>
      </Karta>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Administratora panelis</h1>
          <p className="text-sm text-muted-foreground">Lietotāju saraksts un Physix Pro piekļuves pārvaldība.</p>
        </div>
        <Poga variants="outline" izmers="sm" onClick={() => void ieladetSarakstu()}>
          <RefreshCw className="h-4 w-4" />
          Atjaunot sarakstu
        </Poga>
      </div>

      <Karta>
        <KartasGalva>
          <KartasVirsraksts>Piešķirt Physix Pro piekļuvi</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs>
          <form onSubmit={(e) => void pieskirt(e)} className="grid gap-3 sm:grid-cols-12 sm:items-end">
            <div className="space-y-1.5 sm:col-span-6">
              <Etikete htmlFor="admin-epasts">Lietotāja e-pasts</Etikete>
              <Ievade
                id="admin-epasts"
                type="email"
                value={epasts}
                onChange={(e) => setEpasts(e.target.value)}
                placeholder="skolens@epasts.lv"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-3">
              <Etikete>Termiņš</Etikete>
              <Izvele value={menesi} onValueChange={setMenesi}>
                <IzvelesPoga>
                  <IzvelesVertiba />
                </IzvelesPoga>
                <IzvelesSaturs>
                  <IzvelesElements value="1">1 mēnesis</IzvelesElements>
                  <IzvelesElements value="3">3 mēneši</IzvelesElements>
                  <IzvelesElements value="6">6 mēneši</IzvelesElements>
                  <IzvelesElements value="12">12 mēneši</IzvelesElements>
                </IzvelesSaturs>
              </Izvele>
            </div>
            <div className="sm:col-span-3">
              <Poga type="submit" disabled={gaida} className="w-full">
                <UserCheck className="h-4 w-4" />
                Piešķirt Pro
              </Poga>
            </div>
          </form>
        </KartasSaturs>
      </Karta>

      <Karta>
        <KartasGalva>
          <KartasVirsraksts>Lietotāji ({dati?.lietotaji.length || 0})</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs>
          {!dati ? (
            <p className="text-sm text-muted-foreground">Ielādē lietotājus…</p>
          ) : (
            <Tabula>
              <TabulasGalva>
                <TabulasRinda>
                  <TabulasTh>E-pasts</TabulasTh>
                  <TabulasTh>Statuss</TabulasTh>
                  <TabulasTh>Avots</TabulasTh>
                  <TabulasTh>Darbība</TabulasTh>
                </TabulasRinda>
              </TabulasGalva>
              <TabulasKermenis>
                {dati.lietotaji.map((u) => (
                  <TabulasRinda key={u.id}>
                    <TabulasTd className="font-medium">{u.epasts}</TabulasTd>
                    <TabulasTd>
                      <Nozime variants={u.premium ? 'good' : 'secondary'}>
                        {u.premium ? 'Physix Pro' : 'Bezmaksas'}
                      </Nozime>
                    </TabulasTd>
                    <TabulasTd className="text-xs text-muted-foreground">{u.avots || '—'}</TabulasTd>
                    <TabulasTd>
                      {u.premium ? (
                        <Poga variants="outline" izmers="sm" disabled={gaida} onClick={() => void atcelt(u.epasts)}>
                          <UserX className="h-3.5 w-3.5" />
                          Atcelt
                        </Poga>
                      ) : (
                        <Poga
                          variants="ghost"
                          izmers="sm"
                          onClick={() => {
                            setEpasts(u.epasts);
                          }}
                        >
                          Izvēlēties
                        </Poga>
                      )}
                    </TabulasTd>
                  </TabulasRinda>
                ))}
              </TabulasKermenis>
            </Tabula>
          )}
        </KartasSaturs>
      </Karta>
    </div>
  );
}
