'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Flame, Lock, RotateCcw, Sprout, XCircle, Zap } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { MaksasSiena } from '@/components/MaksasSiena';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { ProgresaJosla } from '@/components/ui/progress';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { Tabula, TabulasGalva, TabulasKermenis, TabulasRinda, TabulasTd, TabulasTh } from '@/components/ui/table';
import { apiPieprasijums } from '@/lib/api-klients';
import { parsetSkaitli } from '@/lib/aprekins';
import type {
  GrutibasPakape,
  PubliskaisJautajums,
  TestaIesniegsanasRezultats,
  TestaSesija,
  VienaJautajumaRezultats,
} from '@/lib/tipi';
import { cn } from '@/lib/utils';

const GRUTIBU_SARAKSTS: {
  id: GrutibasPakape;
  nosaukums: string;
  apraksts: string;
  briva: boolean;
  Ikona: typeof Sprout;
}[] = [
  {
    id: 'viegla',
    nosaukums: 'Viegla',
    apraksts: '8 jautājumi par pamatiem: parādības, nozares, mērījumi.',
    briva: true,
    Ikona: Sprout,
  },
  {
    id: 'videja',
    nosaukums: 'Vidēja',
    apraksts: 'Formulu izvēle, iedaļas vērtība un mērvienību pārrēķini.',
    briva: false,
    Ikona: Zap,
  },
  {
    id: 'gruta',
    nosaukums: 'Grūta',
    apraksts: '5 aprēķinu uzdevumi ar formulām (ātrums, spēks, darbs, jauda, enerģija).',
    briva: false,
    Ikona: Flame,
  },
];

const TEMAS_SOLI: Record<string, number> = {
  Pamati: 1,
  Nozares: 2,
  Lielumi: 4,
  Mērījumi: 5,
  Metode: 6,
  Mērvienības: 4,
};

function formatetLaiku(sekundes: number): string {
  const m = Math.floor(Math.max(0, sekundes) / 60);
  const s = Math.max(0, sekundes) % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function TestaRezultatiBloks({
  rezultats,
  grutibasNosaukums,
  uzSaktJaunu,
}: {
  rezultats: TestaIesniegsanasRezultats;
  grutibasNosaukums: string;
  uzSaktJaunu: () => void;
}) {
  const tagi: Record<string, { ok: number; kopa: number }> = {};
  for (const r of rezultats.rezultati) {
    const eso = tagi[r.tema] || { ok: 0, kopa: 0 };
    tagi[r.tema] = { ok: eso.ok + (r.pareizi ? 1 : 0), kopa: eso.kopa + 1 };
  }
  const kludas = rezultats.rezultati.filter((r) => !r.pareizi);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Rezultāts · {grutibasNosaukums} tests</h1>
        <p className="text-sm text-muted-foreground">Tēmu analīze un kļūdu skaidrojumi.</p>
      </div>

      <Karta className="border-primary/30 text-center">
        <KartasSaturs className="space-y-2 pt-8 pb-8">
          <div className="text-5xl font-extrabold tracking-tight">
            {rezultats.pareizi} / {rezultats.kopa}
          </div>
          <Nozime variants={rezultats.procenti >= 70 ? 'good' : 'bad'} className="text-sm">
            {rezultats.procenti}%
          </Nozime>
          <p className="text-sm text-muted-foreground">
            {rezultats.procenti >= 90
              ? 'Teicami! Temats apgūts pārliecinoši.'
              : rezultats.procenti >= 70
                ? 'Labi padarīts!'
                : 'Vēl nedaudz jāpiestrādā pie atsevišķām tēmām.'}
          </p>
        </KartasSaturs>
      </Karta>

      <Karta>
        <KartasGalva>
          <KartasVirsraksts>Ko tu saproti?</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs>
          <Tabula>
            <TabulasGalva>
              <TabulasRinda>
                <TabulasTh>Tēma</TabulasTh>
                <TabulasTh>Novērtējums</TabulasTh>
                <TabulasTh>Punkti</TabulasTh>
                <TabulasTh>Atkārtošana</TabulasTh>
              </TabulasRinda>
            </TabulasGalva>
            <TabulasKermenis>
              {Object.entries(tagi).map(([tema, stat]) => {
                const proc = Math.round((stat.ok / stat.kopa) * 100);
                const solis = TEMAS_SOLI[tema];
                return (
                  <TabulasRinda key={tema}>
                    <TabulasTd className="font-medium">{tema}</TabulasTd>
                    <TabulasTd>
                      <Nozime variants={proc >= 70 ? 'good' : 'bad'}>
                        {proc >= 70 ? 'Saprot' : 'Jāatkārto'}
                      </Nozime>
                    </TabulasTd>
                    <TabulasTd>
                      {stat.ok} / {stat.kopa}
                    </TabulasTd>
                    <TabulasTd>
                      {proc < 70 ? (
                        <Link
                          href={solis ? `/tema/ko-maca-fizika/${solis}` : '/simulacijas'}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          {solis ? 'Atkārtot teoriju →' : 'Atvērt simulācijas →'}
                        </Link>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TabulasTd>
                  </TabulasRinda>
                );
              })}
            </TabulasKermenis>
          </Tabula>
        </KartasSaturs>
      </Karta>

      <Karta>
        <KartasGalva>
          <KartasVirsraksts>Kļūdu pārskats</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs className="space-y-4">
          {kludas.length === 0 ? (
            <p className="text-sm text-emerald-500">Kļūdu nav! Lielisks darbs.</p>
          ) : (
            kludas.map((k) => (
              <div key={k.jautajumaId} className="space-y-1 rounded-xl border border-border/70 bg-secondary/30 p-3.5 text-sm">
                <div className="font-semibold">{k.jautajums}</div>
                <div className="text-xs text-emerald-500">Pareizā atbilde: {k.pareizaAtbilde}</div>
                {k.skaidrojums ? <p className="text-xs text-muted-foreground">{k.skaidrojums}</p> : null}
              </div>
            ))
          )}
        </KartasSaturs>
      </Karta>

      <Poga onClick={uzSaktJaunu}>
        <RotateCcw className="h-4 w-4" />
        Jauns tests
      </Poga>
    </div>
  );
}

function AktivaTestaBloks({
  sesija,
  grutibasNosaukums,
  laiksSekundes,
  uzPabeigt,
  uzAtcelt,
}: {
  sesija: TestaSesija;
  grutibasNosaukums: string;
  laiksSekundes: number;
  uzPabeigt: (rez: TestaIesniegsanasRezultats) => void;
  uzAtcelt: () => void;
}) {
  const { ierakstitTagu, raditPazinojumu } = izmantotLietotni();
  const [indekss, setIndekss] = useState(0);
  const [atbildes, setAtbildes] = useState<{ jautajumaId: string; atbilde: string }[]>([]);
  const [izvele, setIzvele] = useState('');
  const [skaitlaIevade, setSkaitlaIevade] = useState('');
  const [parbaude, setParbaude] = useState<VienaJautajumaRezultats | null>(null);
  const [parbauda, setParbauda] = useState(false);
  const [atlicis, setAtlicis] = useState(laiksSekundes);
  const pabeigtsRef = useRef(false);
  const atbildesRef = useRef(atbildes);
  atbildesRef.current = atbildes;

  const jautajums: PubliskaisJautajums | undefined = sesija.jautajumi[indekss];

  const iesniegtVisu = useCallback(
    async (sar: { jautajumaId: string; atbilde: string }[]) => {
      if (pabeigtsRef.current) return;
      pabeigtsRef.current = true;
      const atb = await apiPieprasijums<TestaIesniegsanasRezultats>('/api/parbaudijumi/iesniegt', {
        metode: 'POST',
        kermenis: { sesijasId: sesija.sesijasId, atbildes: sar },
      });
      if (atb.ok && atb.dati) {
        uzPabeigt(atb.dati);
      } else {
        pabeigtsRef.current = false;
        raditPazinojumu(atb.kluda || 'Neizdevās iesniegt testu.', 'bad');
      }
    },
    [raditPazinojumu, sesija.sesijasId, uzPabeigt],
  );

  useEffect(() => {
    if (laiksSekundes <= 0) return;
    const t = setInterval(() => {
      setAtlicis((iepr) => {
        if (iepr <= 1) {
          clearInterval(t);
          raditPazinojumu('Laiks beidzies!', 'info');
          void iesniegtVisu(atbildesRef.current);
          return 0;
        }
        return iepr - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [iesniegtVisu, laiksSekundes, raditPazinojumu]);

  const apstiprinatAtbildi = async (dota: string) => {
    if (!jautajums || parbaude || parbauda) return;
    if (jautajums.tips === 'skaitlis' && Number.isNaN(parsetSkaitli(dota))) {
      raditPazinojumu('Ieraksti tikai skaitli (piem., 12,5)', 'bad');
      return;
    }
    setParbauda(true);
    setIzvele(dota);
    const atb = await apiPieprasijums<VienaJautajumaRezultats>('/api/parbaudijumi/atbilde', {
      metode: 'POST',
      kermenis: { sesijasId: sesija.sesijasId, jautajumaId: jautajums.id, atbilde: dota },
    });
    setParbauda(false);
    if (!atb.ok || !atb.dati) {
      raditPazinojumu(atb.kluda || 'Neizdevās pārbaudīt atbildi.', 'bad');
      return;
    }
    setParbaude(atb.dati);
    setAtbildes((iepr) => [...iepr, { jautajumaId: jautajums.id, atbilde: dota }]);
    ierakstitTagu(jautajums.tema, atb.dati.pareizi);
  };

  const uzNakamo = () => {
    if (indekss + 1 < sesija.jautajumi.length) {
      setIndekss((i) => i + 1);
      setParbaude(null);
      setIzvele('');
      setSkaitlaIevade('');
    } else {
      void iesniegtVisu(atbildes);
    }
  };

  if (!jautajums) return null;
  const proc = (indekss / sesija.jautajumi.length) * 100;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight">{grutibasNosaukums} tests</h1>
        <Poga variants="ghost" izmers="sm" onClick={uzAtcelt}>
          <ArrowLeft className="h-4 w-4" />
          Pārtraukt
        </Poga>
      </div>

      <Karta>
        <KartasSaturs className="space-y-5 pt-6">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>
              Jautājums {indekss + 1} / {sesija.jautajumi.length}
            </span>
            {laiksSekundes > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-foreground">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {formatetLaiku(atlicis)}
              </span>
            ) : null}
          </div>

          <ProgresaJosla vertiba={proc} />

          <div className="space-y-1">
            <Nozime variants="secondary">{jautajums.tema}</Nozime>
            <h2 className="pt-1 text-lg font-bold leading-snug">{jautajums.jautajums}</h2>
          </div>

          {jautajums.tips === 'izvele' && jautajums.varianti ? (
            <div className="grid gap-2.5">
              {jautajums.varianti.map((v) => {
                const izveleta = izvele === v;
                const pareizs = parbaude && v === parbaude.pareizaAtbilde;
                const nepareizs = parbaude && izveleta && !parbaude.pareizi;
                return (
                  <button
                    key={v}
                    type="button"
                    disabled={Boolean(parbaude) || parbauda}
                    onClick={() => void apstiprinatAtbildi(v)}
                    className={cn(
                      'w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer disabled:cursor-default',
                      pareizs
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                        : nepareizs
                          ? 'border-destructive bg-destructive/15 text-destructive'
                          : 'border-border bg-background/60 hover:border-primary/50 hover:bg-secondary/70',
                    )}
                  >
                    {v}
                  </button>
                );
              })}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void apstiprinatAtbildi(skaitlaIevade);
              }}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <Ievade
                type="text"
                inputMode="decimal"
                placeholder={`Ieraksti skaitli${jautajums.vieniba ? ` (${jautajums.vieniba})` : ''}`}
                value={skaitlaIevade}
                disabled={Boolean(parbaude) || parbauda}
                onChange={(e) => setSkaitlaIevade(e.target.value)}
              />
              <Poga type="submit" disabled={Boolean(parbaude) || parbauda} className="shrink-0">
                Atbildēt
              </Poga>
            </form>
          )}

          {parbaude ? (
            <div className="space-y-3 rounded-xl border border-border bg-secondary/40 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold">
                {parbaude.pareizi ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-emerald-500">Pareizi!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-destructive" />
                    <span className="text-destructive">Nepareizi. Pareizā atbilde: {parbaude.pareizaAtbilde}</span>
                  </>
                )}
              </div>
              {parbaude.skaidrojums ? <p className="text-muted-foreground">{parbaude.skaidrojums}</p> : null}
              {parbaude.padoms ? <p className="text-xs text-amber-400">Padoms: {parbaude.padoms}</p> : null}
              <Poga onClick={uzNakamo}>
                {indekss + 1 < sesija.jautajumi.length ? 'Tālāk' : 'Pabeigt testu'}
                <ArrowRight className="h-4 w-4" />
              </Poga>
            </div>
          ) : null}
        </KartasSaturs>
      </Karta>
    </div>
  );
}

export function TestiSkats() {
  const { stavoklis, statuss, ierakstitTestu, raditPazinojumu } = izmantotLietotni();
  const [laiks, setLaiks] = useState('0');
  const [sesija, setSesija] = useState<TestaSesija | null>(null);
  const [rezultats, setRezultats] = useState<TestaIesniegsanasRezultats | null>(null);
  const [bloketaGrutiba, setBloketaGrutiba] = useState<GrutibasPakape | null>(null);
  const [ielade, setIelade] = useState(false);

  const sakt = async (grutiba: GrutibasPakape) => {
    setIelade(true);
    setBloketaGrutiba(null);
    const atb = await apiPieprasijums<TestaSesija>('/api/parbaudijumi/sakt', {
      metode: 'POST',
      kermenis: { grutiba },
    });
    setIelade(false);
    if (atb.statuss === 403) {
      setBloketaGrutiba(grutiba);
      return;
    }
    if (!atb.ok || !atb.dati) {
      raditPazinojumu(atb.kluda || 'Neizdevās sākt testu.', 'bad');
      return;
    }
    setRezultats(null);
    setSesija(atb.dati);
  };

  if (bloketaGrutiba) {
    const info = GRUTIBU_SARAKSTS.find((g) => g.id === bloketaGrutiba);
    return (
      <div className="space-y-6">
        <Poga variants="ghost" izmers="sm" onClick={() => setBloketaGrutiba(null)}>
          <ArrowLeft className="h-4 w-4" />
          Visi testi
        </Poga>
        <MaksasSiena
          virsraksts={`${info?.nosaukums || 'Pro'} grūtības pakāpe`}
          apaksvirsraksts="Vieglie testi ir pieejami bez maksas. Vidējie un grūtie aprēķinu testi ar kļūdu analīzi ir pieejami ar Physix Pro."
        />
      </div>
    );
  }

  if (rezultats) {
    const nosaukums = GRUTIBU_SARAKSTS.find((g) => g.id === rezultats.grutiba)?.nosaukums || '';
    return (
      <TestaRezultatiBloks
        rezultats={rezultats}
        grutibasNosaukums={nosaukums}
        uzSaktJaunu={() => {
          setRezultats(null);
          setSesija(null);
        }}
      />
    );
  }

  if (sesija) {
    const nosaukums = GRUTIBU_SARAKSTS.find((g) => g.id === sesija.grutiba)?.nosaukums || '';
    return (
      <AktivaTestaBloks
        sesija={sesija}
        grutibasNosaukums={nosaukums}
        laiksSekundes={Number(laiks) || 0}
        uzAtcelt={() => setSesija(null)}
        uzPabeigt={(r) => {
          const d = new Date();
          ierakstitTestu(
            {
              datums: `${d.toLocaleDateString('lv-LV')} ${d.toLocaleTimeString('lv-LV', { hour: '2-digit', minute: '2-digit' })}`,
              nosaukums,
              pareizi: r.pareizi,
              kopa: r.kopa,
              procenti: r.procenti,
            },
            r.pareizi,
          );
          setSesija(null);
          setRezultats(r);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Uzdevumi un testi</h1>
        <p className="text-sm text-muted-foreground">
          Izvēlies grūtības pakāpi. Pēc testa redzēsi, kuras tēmas jau saproti un kuras vēl jāatkārto.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {GRUTIBU_SARAKSTS.map(({ id, nosaukums, apraksts, briva, Ikona }) => {
          const blokets = !briva && !statuss?.premium;
          return (
            <button
              key={id}
              type="button"
              disabled={ielade}
              onClick={() => void sakt(id)}
              className="text-left cursor-pointer disabled:opacity-60"
            >
              <Karta className="h-full transition-all hover:-translate-y-0.5 hover:border-primary/50">
                <KartasGalva className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Ikona className="h-5 w-5" />
                    </div>
                    {blokets ? (
                      <Nozime variants="pro">
                        <Lock className="h-3 w-3" />
                        Physix Pro
                      </Nozime>
                    ) : (
                      <Nozime variants="good">Bezmaksas</Nozime>
                    )}
                  </div>
                  <div className="space-y-1">
                    <KartasVirsraksts>{nosaukums}</KartasVirsraksts>
                    <KartasApraksts>{apraksts}</KartasApraksts>
                  </div>
                </KartasGalva>
              </Karta>
            </button>
          );
        })}
      </div>

      <Karta>
        <KartasSaturs className="flex flex-col gap-2 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Etikete htmlFor="laika-izvele">Laika ierobežojums</Etikete>
          <div className="w-full sm:w-56">
            <Izvele value={laiks} onValueChange={setLaiks}>
              <IzvelesPoga id="laika-izvele">
                <IzvelesVertiba />
              </IzvelesPoga>
              <IzvelesSaturs>
                <IzvelesElements value="0">Bez ierobežojuma</IzvelesElements>
                <IzvelesElements value="120">2 minūtes</IzvelesElements>
                <IzvelesElements value="300">5 minūtes</IzvelesElements>
                <IzvelesElements value="600">10 minūtes</IzvelesElements>
              </IzvelesSaturs>
            </Izvele>
          </div>
        </KartasSaturs>
      </Karta>

      <Karta>
        <KartasGalva>
          <KartasVirsraksts>Rezultātu vēsture</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs>
          {stavoklis.vesture.length === 0 ? (
            <p className="text-sm text-muted-foreground">Vēl nav neviena testa. Sāc ar vieglo!</p>
          ) : (
            <Tabula>
              <TabulasGalva>
                <TabulasRinda>
                  <TabulasTh>Datums</TabulasTh>
                  <TabulasTh>Tests</TabulasTh>
                  <TabulasTh>Rezultāts</TabulasTh>
                </TabulasRinda>
              </TabulasGalva>
              <TabulasKermenis>
                {stavoklis.vesture.slice(0, 8).map((h, i) => (
                  <TabulasRinda key={`${h.datums}-${i}`}>
                    <TabulasTd className="text-muted-foreground">{h.datums}</TabulasTd>
                    <TabulasTd className="font-medium">{h.nosaukums}</TabulasTd>
                    <TabulasTd>
                      <Nozime variants={h.procenti >= 70 ? 'good' : 'bad'}>
                        {h.pareizi} / {h.kopa} ({h.procenti}%)
                      </Nozime>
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
