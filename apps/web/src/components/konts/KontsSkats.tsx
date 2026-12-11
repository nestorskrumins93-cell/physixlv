'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Cloud, KeyRound, LogOut, Shield, User } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { Cilnes, CilnesPoga, CilnesSaturs, CilnuSaraksts } from '@/components/ui/tabs';
import {
  atjaunotParoli,
  izrakstitiesNoKonta,
  nosutitParolesAtjaunosanu,
  pieteiktiesArParoli,
  registretKontu,
} from '@/lib/supabase-klients';

function ParolesAtjaunosanasForma({ uzPabeigt }: { uzPabeigt: () => void }) {
  const { raditPazinojumu } = izmantotLietotni();
  const [parole, setParole] = useState('');
  const [atkartoti, setAtkartoti] = useState('');
  const [gaida, setGaida] = useState(false);

  const saglabat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parole.length < 6) {
      raditPazinojumu('Parolei jābūt vismaz 6 simbolus garai.', 'bad');
      return;
    }
    if (parole !== atkartoti) {
      raditPazinojumu('Paroles nesakrīt.', 'bad');
      return;
    }
    setGaida(true);
    const r = await atjaunotParoli(parole);
    setGaida(false);
    if (r.kluda) {
      raditPazinojumu(r.kluda, 'bad');
      return;
    }
    raditPazinojumu('Parole veiksmīgi atjaunota!', 'good');
    uzPabeigt();
  };

  return (
    <Karta className="max-w-md">
      <KartasGalva>
        <KartasVirsraksts className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          Jauna parole
        </KartasVirsraksts>
        <KartasApraksts>Ievadi jaunu paroli savam Physix kontam.</KartasApraksts>
      </KartasGalva>
      <KartasSaturs>
        <form onSubmit={(e) => void saglabat(e)} className="space-y-4">
          <div className="space-y-1.5">
            <Etikete htmlFor="jauna-parole">Jaunā parole</Etikete>
            <Ievade
              id="jauna-parole"
              type="password"
              value={parole}
              onChange={(e) => setParole(e.target.value)}
              placeholder="Vismaz 6 simboli"
            />
          </div>
          <div className="space-y-1.5">
            <Etikete htmlFor="atkartot-paroli">Atkārto paroli</Etikete>
            <Ievade
              id="atkartot-paroli"
              type="password"
              value={atkartoti}
              onChange={(e) => setAtkartoti(e.target.value)}
            />
          </div>
          <Poga type="submit" disabled={gaida} className="w-full">
            Saglabāt jauno paroli
          </Poga>
        </form>
      </KartasSaturs>
    </Karta>
  );
}

export function KontsSkats() {
  const { lietotajs, statuss, ielade, raditPazinojumu, atjaunotStatusu } = izmantotLietotni();
  const [epasts, setEpasts] = useState('');
  const [parole, setParole] = useState('');
  const [rezims, setRezims] = useState<'ienakt' | 'registreties' | 'aizmirsu'>('ienakt');
  const [atjaunosana, setAtjaunosana] = useState(false);
  const [gaida, setGaida] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    if (p.get('atjaunot') === '1' || window.location.hash.includes('type=recovery')) {
      setAtjaunosana(true);
    }
  }, []);

  const iesniegt = async (e: React.FormEvent) => {
    e.preventDefault();
    const tirsEpasts = epasts.trim();
    if (!tirsEpasts) {
      raditPazinojumu('Ieraksti e-pasta adresi.', 'bad');
      return;
    }
    setGaida(true);
    if (rezims === 'aizmirsu') {
      const r = await nosutitParolesAtjaunosanu(tirsEpasts);
      setGaida(false);
      raditPazinojumu(r.kluda || 'Paroles atjaunošanas saite nosūtīta uz tavu e-pastu!', r.kluda ? 'bad' : 'good');
      return;
    }
    if (parole.length < 6) {
      setGaida(false);
      raditPazinojumu('Parolei jābūt vismaz 6 simbolus garai.', 'bad');
      return;
    }
    if (rezims === 'ienakt') {
      const r = await pieteiktiesArParoli(tirsEpasts, parole);
      setGaida(false);
      if (r.kluda) raditPazinojumu(r.kluda, 'bad');
      else {
        raditPazinojumu('Veiksmīgi pieteicies!', 'good');
        void atjaunotStatusu();
      }
      return;
    }
    const r = await registretKontu(tirsEpasts, parole);
    setGaida(false);
    if (r.kluda) {
      raditPazinojumu(r.kluda, 'bad');
    } else if (r.sesijaAktiva) {
      raditPazinojumu('Konts izveidots un pieslēgts!', 'good');
      void atjaunotStatusu();
    } else {
      raditPazinojumu('Konts izveidots! Apstiprini savu e-pastu, lai pabeigtu reģistrāciju.', 'info');
    }
  };

  if (ielade) {
    return <p className="text-sm text-muted-foreground">Ielādē konta informāciju…</p>;
  }

  if (atjaunosana) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Paroles atjaunošana</h1>
          <p className="text-sm text-muted-foreground">Iestati jaunu paroli savam mākoņa kontam.</p>
        </div>
        <ParolesAtjaunosanasForma uzPabeigt={() => setAtjaunosana(false)} />
      </div>
    );
  }

  if (lietotajs) {
    const derigs = statuss?.derigsLidz
      ? new Date(statuss.derigsLidz).toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' })
      : null;

    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Mans konts</h1>
          <p className="text-sm text-muted-foreground">Tavs mākoņa profils, abonements un progresa sinhronizācija.</p>
        </div>

        <Karta className="max-w-xl">
          <KartasGalva>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <KartasVirsraksts className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                {lietotajs.email}
              </KartasVirsraksts>
              <Nozime variants={statuss?.premium ? 'good' : 'secondary'}>
                {statuss?.premium ? `Physix Pro${derigs ? ` līdz ${derigs}` : ''}` : 'Bezmaksas plāns'}
              </Nozime>
            </div>
            <KartasApraksts className="flex items-center gap-2 pt-1">
              <Cloud className="h-4 w-4 text-emerald-500" />
              Mācību progress automātiski tiek saglabāts mākonī.
            </KartasApraksts>
          </KartasGalva>
          <KartasSaturs className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-sm text-emerald-500">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Konts ir aktīvs un sinhronizēts visās ierīcēs.</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Poga kaBerns>
                <Link href="/profils">Atvērt profilu un statistiku</Link>
              </Poga>
              <Poga kaBerns variants="outline">
                <Link href="/abonements">{statuss?.premium ? 'Abonementa informācija' : 'Iegūt Physix Pro'}</Link>
              </Poga>
              {statuss?.admins ? (
                <Poga kaBerns variants="outline">
                  <Link href="/administrators">
                    <Shield className="h-4 w-4" />
                    Administrators
                  </Link>
                </Poga>
              ) : null}
              <Poga
                variants="ghost"
                onClick={() => {
                  void izrakstitiesNoKonta().then(() => raditPazinojumu('Izrakstījies no konta.', 'info'));
                }}
              >
                <LogOut className="h-4 w-4" />
                Izrakstīties
              </Poga>
            </div>
          </KartasSaturs>
        </Karta>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Konts un mākoņa sinhronizācija</h1>
        <p className="text-sm text-muted-foreground">
          Piesakies vai izveido kontu, lai saglabātu XP un testus visās ierīcēs un aktivizētu Physix Pro.
        </p>
      </div>

      <Karta className="max-w-md">
        <KartasSaturs className="space-y-5 pt-6">
          <Cilnes value={rezims} onValueChange={(v) => setRezims(v as 'ienakt' | 'registreties' | 'aizmirsu')}>
            <CilnuSaraksts className="w-full">
              <CilnesPoga value="ienakt" className="flex-1">
                Pieteikties
              </CilnesPoga>
              <CilnesPoga value="registreties" className="flex-1">
                Reģistrēties
              </CilnesPoga>
              <CilnesPoga value="aizmirsu" className="flex-1">
                Atjaunot
              </CilnesPoga>
            </CilnuSaraksts>

            <CilnesSaturs value={rezims}>
              <form onSubmit={(e) => void iesniegt(e)} className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Etikete htmlFor="konta-epasts">E-pasta adrese</Etikete>
                  <Ievade
                    id="konta-epasts"
                    type="email"
                    autoComplete="email"
                    value={epasts}
                    onChange={(e) => setEpasts(e.target.value)}
                    placeholder="vards@epasts.lv"
                  />
                </div>
                {rezims !== 'aizmirsu' ? (
                  <div className="space-y-1.5">
                    <Etikete htmlFor="konta-parole">Parole</Etikete>
                    <Ievade
                      id="konta-parole"
                      type="password"
                      autoComplete={rezims === 'ienakt' ? 'current-password' : 'new-password'}
                      value={parole}
                      onChange={(e) => setParole(e.target.value)}
                      placeholder="Vismaz 6 simboli"
                    />
                  </div>
                ) : null}
                <Poga type="submit" disabled={gaida} className="w-full">
                  {rezims === 'ienakt'
                    ? 'Pieteikties'
                    : rezims === 'registreties'
                      ? 'Izveidot kontu'
                      : 'Nosūtīt atjaunošanas saiti'}
                </Poga>
              </form>
            </CilnesSaturs>
          </Cilnes>
        </KartasSaturs>
      </Karta>
    </div>
  );
}
