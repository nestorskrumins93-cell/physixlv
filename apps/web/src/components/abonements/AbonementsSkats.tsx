'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, ExternalLink, RefreshCw, User } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { Tabula, TabulasGalva, TabulasKermenis, TabulasRinda, TabulasTd, TabulasTh } from '@/components/ui/table';
import { apiPieprasijums } from '@/lib/api-klients';

const KATALOGA_ADRESE = 'https://jalatvia.lv/katalogs/physix';

interface PlanaInfo {
  id: 'menesha' | 'gada';
  nosaukums: string;
  cenaCenti: number;
  valuta: string;
  intervals: string;
}

interface PlanuAtbilde {
  katalogaAdrese: string;
  plani: PlanaInfo[];
}

const SALIDZINAJUMS = [
  ['1. tēma „Ko māca fizika?”', '✓ Pilnībā', '✓ Pilnībā'],
  ['2.–10. tēma (gāze, mehānika, elektrība u.c.)', '1–2 ievadsoļi', '✓ Visi soļi'],
  ['Interaktīvās simulācijas', '4 pamata', '✓ Visas 9'],
  ['Testu grūtības pakāpes', 'Viegla', '✓ Viegla, Vidēja, Grūta'],
  ['Simulāciju kalkulators un skolotājs', '✓ Iekļauts', '✓ Iekļauts'],
];

function atvertAdresi(adrese: string): void {
  try {
    if (window.top && window.top !== window) {
      window.top.location.href = adrese;
    } else {
      window.location.href = adrese;
    }
  } catch {
    window.location.assign(adrese);
  }
}

export function AbonementsSkats() {
  const { lietotajs, statuss, atjaunotStatusu, raditPazinojumu } = izmantotLietotni();
  const [planiInfo, setPlaniInfo] = useState<PlanuAtbilde | null>(null);
  const [parbauda, setParbauda] = useState(false);
  const [apstradaPlanu, setApstradaPlanu] = useState<'menesha' | 'gada' | null>(null);
  const [pirkumaZina, setPirkumaZina] = useState<{ nosaukums: string; adrese: string } | null>(null);

  useEffect(() => {
    void apiPieprasijums<PlanuAtbilde>('/api/maksajumi/plani').then((r) => {
      if (r.ok && r.dati) setPlaniInfo(r.dati);
    });
  }, []);

  const derigs = statuss?.derigsLidz
    ? new Date(statuss.derigsLidz).toLocaleDateString('lv-LV', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '';
  const katalogs = planiInfo?.katalogaAdrese || KATALOGA_ADRESE;

  const saktPirkumu = async (plans: 'menesha' | 'gada') => {
    if (statuss?.premium) {
      raditPazinojumu('Physix Pro jau ir aktīvs tavā kontā!', 'good');
      return;
    }
    const nosaukums = plans === 'menesha' ? 'Mēneša plāns (4,99 €/mēn)' : 'Mācību gada plāns (29,99 €/gadā)';
    if (!lietotajs) {
      setPirkumaZina({ nosaukums, adrese: katalogs });
      return;
    }
    setApstradaPlanu(plans);
    const r = await apiPieprasijums<{ adrese: string }>('/api/maksajumi/checkout', {
      metode: 'POST',
      kermenis: { plans },
    });
    setApstradaPlanu(null);
    if (!r.ok || !r.dati) {
      raditPazinojumu(r.kluda || 'Neizdevās atvērt katalogu.', 'bad');
      return;
    }
    const adrese = r.dati.adrese || katalogs;
    setPirkumaZina({ nosaukums, adrese });
    atvertAdresi(adrese);
  };

  const atjaunot = async () => {
    setParbauda(true);
    const jauns = await atjaunotStatusu();
    setParbauda(false);
    if (jauns?.premium) {
      raditPazinojumu('Physix Pro ir aktīvs!', 'good');
    } else {
      raditPazinojumu('Abonements vēl nav aktīvs. Ja tikko nopirki JA Latvia katalogā, uzgaidi aktivizāciju un mēģini vēlreiz.', 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Physix Pro</h1>
        <p className="text-sm text-muted-foreground">
          Atbloķē visas nodarbības, simulācijas un padziļinātos testus, iegādājoties abonementu JA Latvia katalogā.
        </p>
      </div>

      <Karta className="border-primary/30">
        <KartasSaturs className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <Nozime variants={statuss?.premium ? 'good' : 'secondary'}>
              {statuss?.premium
                ? `✓ Aktīvs mākoņa abonements${derigs ? ` līdz ${derigs}` : ''}`
                : 'Bezmaksas plāns'}
            </Nozime>
            <h2 className="text-xl font-bold">
              {statuss?.premium ? 'Tev ir pilna piekļuve visam saturam!' : 'Izvēlies sev ērtāko plānu'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lietotajs
                ? `Pieteicies kā ${lietotajs.email}.`
                : 'Vispirms piesakies kontā, lai pēc pirkuma JA Latvia katalogā Pro piekļuve tiktu piesaistīta tavam kontam.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lietotajs && !statuss?.premium ? (
              <Poga variants="outline" izmers="sm" disabled={parbauda} onClick={() => void atjaunot()}>
                <RefreshCw className="h-4 w-4" />
                {parbauda ? 'Pārbauda…' : 'Pārbaudīt statusu'}
              </Poga>
            ) : null}
            {!lietotajs ? (
              <Poga kaBerns izmers="sm">
                <Link href="/konts">
                  <User className="h-4 w-4" />
                  Pieteikties kontā
                </Link>
              </Poga>
            ) : null}
          </div>
        </KartasSaturs>
      </Karta>

      <div className="grid gap-6 md:grid-cols-2">
        <Karta>
          <KartasGalva>
            <div>
              <Nozime variants="secondary">Elastīgs</Nozime>
            </div>
            <KartasVirsraksts className="pt-2">Mēneša plāns</KartasVirsraksts>
            <div className="text-3xl font-extrabold">
              4,99 € <span className="text-sm font-normal text-muted-foreground">/ mēnesī</span>
            </div>
            <KartasApraksts>Piemērots ātrai sagatavošanai kontroldarbam vai eksāmenam.</KartasApraksts>
          </KartasGalva>
          <KartasSaturs className="space-y-4">
            <ul className="space-y-2 text-sm">
              {[
                'Visas tēmas un interaktīvie soļi',
                'Visas 9 fizikas simulācijas',
                'Vidējie un grūtie testi',
                'Atceļams jebkurā brīdī',
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Poga
              className="w-full"
              disabled={apstradaPlanu !== null}
              onClick={() => void saktPirkumu('menesha')}
            >
              {statuss?.premium ? '✓ Plāns aktīvs' : 'Pirkt JA Latvia katalogā'}
              {!statuss?.premium ? <ExternalLink className="h-4 w-4" /> : null}
            </Poga>
          </KartasSaturs>
        </Karta>

        <Karta className="border-[#38b6ff]/50 bg-gradient-to-b from-[#4910bc]/15 via-card to-[#1f48ff]/15">
          <KartasGalva>
            <div>
              <Nozime variants="good">Ietaupi 50%</Nozime>
            </div>
            <KartasVirsraksts className="pt-2">Mācību gada plāns</KartasVirsraksts>
            <div className="text-3xl font-extrabold">
              29,99 € <span className="text-sm font-normal text-muted-foreground">/ gadā</span>
            </div>
            <KartasApraksts>Pilna piekļuve visam mācību gadam — tikai ~2,50 € mēnesī.</KartasApraksts>
          </KartasGalva>
          <KartasSaturs className="space-y-4">
            <ul className="space-y-2 text-sm">
              {[
                'Viss, kas iekļauts mēneša plānā',
                'Jaunās tēmas uzreiz pēc iznākšanas',
                'Progresa sinhronizācija mākonī',
                'Labākā vērtība skolēniem',
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Poga
              className="w-full"
              disabled={apstradaPlanu !== null}
              onClick={() => void saktPirkumu('gada')}
            >
              {statuss?.premium ? '✓ Plāns aktīvs' : 'Pirkt JA Latvia katalogā'}
              {!statuss?.premium ? <ExternalLink className="h-4 w-4" /> : null}
            </Poga>
          </KartasSaturs>
        </Karta>
      </div>

      {pirkumaZina ? (
        <Karta className="border-primary/40">
          <KartasGalva>
            <KartasVirsraksts>
              {lietotajs ? `Pirkums: ${pirkumaZina.nosaukums}` : 'Vispirms piesakies kontā'}
            </KartasVirsraksts>
            <KartasApraksts>
              {lietotajs
                ? `Abonementa iegāde notiek JA Latvia katalogā (jalatvia.lv/katalogs/physix). Pirkuma brīdī norādi savu konta e-pastu (${lietotajs.email}), un pēc pasūtījuma apstiprināšanas šeit nospied „Pārbaudīt statusu”.`
                : 'Lai pēc pirkuma JA Latvia katalogā Physix Pro tiktu aktivizēts tavā kontā, vispirms piesakies vai izveido kontu.'}
            </KartasApraksts>
          </KartasGalva>
          <KartasSaturs className="flex flex-wrap gap-2">
            {!lietotajs ? (
              <Poga kaBerns>
                <Link href="/konts">
                  <User className="h-4 w-4" />
                  Pieteikties kontā
                </Link>
              </Poga>
            ) : null}
            <Poga kaBerns variants={lietotajs ? 'default' : 'outline'}>
              <a href={pirkumaZina.adrese} target="_blank" rel="noopener noreferrer">
                Atvērt JA Latvia katalogu
                <ExternalLink className="h-4 w-4" />
              </a>
            </Poga>
          </KartasSaturs>
        </Karta>
      ) : null}

      <Karta>
        <KartasGalva>
          <KartasVirsraksts>Plānu salīdzinājums</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs>
          <Tabula>
            <TabulasGalva>
              <TabulasRinda>
                <TabulasTh>Iespēja</TabulasTh>
                <TabulasTh>Bezmaksas</TabulasTh>
                <TabulasTh>Physix Pro</TabulasTh>
              </TabulasRinda>
            </TabulasGalva>
            <TabulasKermenis>
              {SALIDZINAJUMS.map(([iespeja, bezmaksas, pro]) => (
                <TabulasRinda key={iespeja}>
                  <TabulasTd className="font-medium">{iespeja}</TabulasTd>
                  <TabulasTd className="text-muted-foreground">{bezmaksas}</TabulasTd>
                  <TabulasTd className="font-semibold text-emerald-500">{pro}</TabulasTd>
                </TabulasRinda>
              ))}
            </TabulasKermenis>
          </Tabula>
        </KartasSaturs>
      </Karta>

      <p className="text-center text-xs text-muted-foreground">
        Visas cenas norādītas EUR. Atceļams jebkurā brīdī. Iegādājoties <strong>Physix Pro</strong>, piemērojami{' '}
        <Link href="/noteikumi" className="text-primary underline">
          lietošanas noteikumi
        </Link>{' '}
        (t.sk. ES 14 dienu atteikuma tiesību nosacījumi digitālajam saturam),{' '}
        <Link href="/privatums" className="text-primary underline">
          privātuma politika
        </Link>{' '}
        un{' '}
        <Link href="/sikdatnes" className="text-primary underline">
          sīkdatņu politika
        </Link>
        .
      </p>
    </div>
  );
}
