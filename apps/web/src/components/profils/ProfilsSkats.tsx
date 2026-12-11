'use client';

import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Sparkles, Trash2, Trophy } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { Sledzis } from '@/components/ui/switch';
import { Tabula, TabulasGalva, TabulasKermenis, TabulasRinda, TabulasTd, TabulasTh } from '@/components/ui/table';
import { Cilnes, CilnesPoga, CilnesSaturs, CilnuSaraksts } from '@/components/ui/tabs';
import { apiPieprasijums } from '@/lib/api-klients';
import { parsetSkaitli } from '@/lib/aprekins';
import { SASNIEGUMI_SARAKSTS, dienasAtslega, iegutLimeni } from '@/lib/glabatuve';
import { KLASES_SADALAS, type DienasUzdevums, type SkolasKlase } from '@/lib/tipi';
import { cn } from '@/lib/utils';

const DIENAS_NOSAUKUMI = ['Sv', 'Pr', 'Ot', 'Tr', 'Ce', 'Pk', 'Se'];

function XpGrafiks({ xpVesture }: { xpVesture: Record<string, number> }) {
  const dienas = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const atslega = dienasAtslega(d);
    return {
      atslega,
      etikete: DIENAS_NOSAUKUMI[d.getDay()],
      xp: xpVesture[atslega] || 0,
    };
  });
  const maks = Math.max(20, ...dienas.map((d) => d.xp));

  return (
    <Karta>
      <KartasGalva>
        <KartasVirsraksts>7 dienu XP aktivitāte</KartasVirsraksts>
        <KartasApraksts>Tavs ikdienas mācību temps pēdējā nedēļā.</KartasApraksts>
      </KartasGalva>
      <KartasSaturs>
        <svg viewBox="0 0 350 130" className="h-36 w-full" role="img" aria-label="7 dienu XP grafiks">
          {dienas.map((d, i) => {
            const x = 14 + i * 48;
            const augstums = Math.max(4, Math.round((d.xp / maks) * 80));
            const y = 95 - augstums;
            return (
              <g key={d.atslega}>
                <rect x={x} y={y} width={28} height={augstums} rx={6} className="fill-primary/80" />
                <text x={x + 14} y={y - 4} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                  {d.xp}
                </text>
                <text x={x + 14} y={114} textAnchor="middle" className="fill-foreground text-[11px] font-medium">
                  {d.etikete}
                </text>
              </g>
            );
          })}
        </svg>
      </KartasSaturs>
    </Karta>
  );
}

function DienasUzdevumsBloks() {
  const { stavoklis, saglabatDienu, raditPazinojumu } = izmantotLietotni();
  const sodiena = dienasAtslega();
  const izpildits = Boolean(stavoklis.diena[sodiena]);
  const [uzdevums, setUzdevums] = useState<DienasUzdevums | null>(null);
  const [atbilde, setAtbilde] = useState('');
  const [padoms, setPadoms] = useState('');
  const [parbauda, setParbauda] = useState(false);

  useEffect(() => {
    void apiPieprasijums<DienasUzdevums>(`/api/parbaudijumi/diena?diena=${sodiena}`).then((r) => {
      if (r.ok && r.dati) setUzdevums(r.dati);
    });
  }, [sodiena]);

  const iesniegt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uzdevums || izpildits || parbauda) return;
    if (Number.isNaN(parsetSkaitli(atbilde))) {
      raditPazinojumu('Ieraksti skaitli (piem., 12,5)', 'bad');
      return;
    }
    setParbauda(true);
    const r = await apiPieprasijums<{ pareizi: boolean; pareizaAtbilde: string; skaidrojums: string; padoms: string }>(
      '/api/parbaudijumi/diena',
      { metode: 'POST', kermenis: { diena: sodiena, atbilde } },
    );
    setParbauda(false);
    if (!r.ok || !r.dati) {
      raditPazinojumu(r.kluda || 'Neizdevās pārbaudīt atbildi.', 'bad');
      return;
    }
    if (r.dati.pareizi) {
      saglabatDienu(sodiena);
      setPadoms(r.dati.skaidrojums);
    } else {
      setPadoms(r.dati.padoms || 'Mēģini vēlreiz!');
      raditPazinojumu('Atbilde vēl nav pareiza.', 'bad');
    }
  };

  return (
    <Karta className="border-primary/25">
      <KartasGalva>
        <div className="flex items-center justify-between gap-2">
          <KartasVirsraksts className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Dienas izaicinājums
          </KartasVirsraksts>
          <Nozime variants={izpildits ? 'good' : 'default'}>
            {izpildits ? '✓ Izpildīts šodien' : '+15 XP'}
          </Nozime>
        </div>
        <KartasApraksts>Katru dienu viens jauns fizikas uzdevums ({sodiena}).</KartasApraksts>
      </KartasGalva>
      <KartasSaturs className="space-y-3">
        {!uzdevums ? (
          <p className="text-sm text-muted-foreground">Ielādē dienas uzdevumu…</p>
        ) : izpildits ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-500">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Šodienas uzdevums jau atrisināts! Rīt tevi gaidīs jauns.</span>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium leading-relaxed">{uzdevums.jautajums}</p>
            <form onSubmit={(e) => void iesniegt(e)} className="flex flex-col gap-2 sm:flex-row">
              <Ievade
                inputMode="decimal"
                placeholder={`Atbilde (${uzdevums.vieniba})`}
                value={atbilde}
                onChange={(e) => setAtbilde(e.target.value)}
              />
              <Poga type="submit" disabled={parbauda} className="shrink-0">
                Pārbaudīt
              </Poga>
            </form>
            {padoms ? <p className="text-xs text-amber-400">{padoms}</p> : null}
          </>
        )}
      </KartasSaturs>
    </Karta>
  );
}

export function ProfilsSkats({ sakumaSadala = 'parskats' }: { sakumaSadala?: 'parskats' | 'sasniegumi' }) {
  const { stavoklis, atjaunotVardu, iestatitPieejamibu, dzestProgresu } = izmantotLietotni();
  const [sadala, setSadala] = useState<'parskats' | 'sasniegumi'>(sakumaSadala);
  const [vards, setVards] = useState(stavoklis.vards);
  const [limenis, setLimenis] = useState<SkolasKlase>(stavoklis.limenis);
  const [apstiprinatDzesanu, setApstiprinatDzesanu] = useState(false);

  useEffect(() => {
    setVards(stavoklis.vards);
    setLimenis(stavoklis.limenis);
  }, [stavoklis.vards, stavoklis.limenis]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    if (p.get('sadala') === 'sasniegumi') setSadala('sasniegumi');
  }, []);

  const statistikas = [
    { etikete: 'Līmenis un XP', vertiba: `${iegutLimeni(stavoklis.xp)}. līm. · ${stavoklis.xp} XP` },
    { etikete: 'Dienu sērija', vertiba: `${stavoklis.serija} d. (rekords ${stavoklis.labakaSerija})` },
    { etikete: 'Atrisināti uzdevumi', vertiba: String(stavoklis.atrisinati) },
    { etikete: 'Labākais tests', vertiba: `${stavoklis.labakaisTests}%` },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Mans profils</h1>
        <p className="text-sm text-muted-foreground">Statistika, sasniegumi, dienas uzdevums un pieejamības iestatījumi.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statistikas.map((s) => (
          <Karta key={s.etikete}>
            <KartasSaturs className="space-y-1 pt-5">
              <div className="text-xs text-muted-foreground">{s.etikete}</div>
              <div className="text-xl font-extrabold tracking-tight">{s.vertiba}</div>
            </KartasSaturs>
          </Karta>
        ))}
      </div>

      <Cilnes value={sadala} onValueChange={(v) => setSadala(v === 'sasniegumi' ? 'sasniegumi' : 'parskats')}>
        <CilnuSaraksts>
          <CilnesPoga value="parskats">Pārskats un iestatījumi</CilnesPoga>
          <CilnesPoga value="sasniegumi">
            Sasniegumi ({stavoklis.sasniegumi.length}/{SASNIEGUMI_SARAKSTS.length})
          </CilnesPoga>
        </CilnuSaraksts>

        <CilnesSaturs value="parskats" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <XpGrafiks xpVesture={stavoklis.xpVesture} />
            <DienasUzdevumsBloks />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Karta>
              <KartasGalva>
                <KartasVirsraksts>Profila dati</KartasVirsraksts>
              </KartasGalva>
              <KartasSaturs>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    atjaunotVardu(vards.trim(), limenis);
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <Etikete htmlFor="profila-vards">Vārds</Etikete>
                    <Ievade
                      id="profila-vards"
                      value={vards}
                      onChange={(e) => setVards(e.target.value)}
                      placeholder="Tavs vārds"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Etikete>Klase</Etikete>
                    <Izvele value={limenis} onValueChange={(v) => setLimenis(v as SkolasKlase)}>
                      <IzvelesPoga>
                        <IzvelesVertiba />
                      </IzvelesPoga>
                      <IzvelesSaturs>
                        {KLASES_SADALAS.map((k) => (
                          <IzvelesElements key={k.id} value={k.id}>
                            {k.nosaukums}
                          </IzvelesElements>
                        ))}
                      </IzvelesSaturs>
                    </Izvele>
                  </div>
                  <Poga type="submit">Saglabāt izmaiņas</Poga>
                </form>
              </KartasSaturs>
            </Karta>

            <Karta>
              <KartasGalva>
                <KartasVirsraksts>Pieejamība</KartasVirsraksts>
                <KartasApraksts>Pielāgo teksta izmēru un lasīšanas režīmu.</KartasApraksts>
              </KartasGalva>
              <KartasSaturs className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Etikete>Teksta izmērs</Etikete>
                  <div className="flex gap-1.5">
                    {(
                      [
                        ['sm', 'Mazs'],
                        ['md', 'Normāls'],
                        ['lg', 'Liels'],
                      ] as const
                    ).map(([kods, nos]) => (
                      <Poga
                        key={kods}
                        izmers="sm"
                        variants={stavoklis.fontaIzmers === kods ? 'default' : 'outline'}
                        onClick={() => iestatitPieejamibu({ fontaIzmers: kods })}
                      >
                        {nos}
                      </Poga>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Etikete htmlFor="augsts-kontrasts">Augsts kontrasts</Etikete>
                  <Sledzis
                    id="augsts-kontrasts"
                    checked={stavoklis.augstsKontrasts}
                    onCheckedChange={(v) => iestatitPieejamibu({ augstsKontrasts: v })}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Etikete htmlFor="samazinata-kustiba">Samazinātas animācijas</Etikete>
                  <Sledzis
                    id="samazinata-kustiba"
                    checked={stavoklis.samazinataKustiba}
                    onCheckedChange={(v) => iestatitPieejamibu({ samazinataKustiba: v })}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Etikete htmlFor="plats-lasijums">Platāks satura izkārtojums</Etikete>
                  <Sledzis
                    id="plats-lasijums"
                    checked={stavoklis.platsLasijums}
                    onCheckedChange={(v) => iestatitPieejamibu({ platsLasijums: v })}
                  />
                </div>
              </KartasSaturs>
            </Karta>
          </div>

          <Karta>
            <KartasGalva>
              <KartasVirsraksts>Pēdējie testi</KartasVirsraksts>
            </KartasGalva>
            <KartasSaturs>
              {stavoklis.vesture.length === 0 ? (
                <p className="text-sm text-muted-foreground">Testu vēsture vēl ir tukša.</p>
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
                    {stavoklis.vesture.slice(0, 10).map((h, i) => (
                      <TabulasRinda key={`${h.datums}-${i}`}>
                        <TabulasTd className="text-muted-foreground">{h.datums}</TabulasTd>
                        <TabulasTd>{h.nosaukums}</TabulasTd>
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

          <Karta className="border-destructive/30">
            <KartasSaturs className="flex flex-col items-start justify-between gap-3 pt-5 sm:flex-row sm:items-center">
              <div>
                <div className="font-semibold text-destructive">Dzēst visu progresu</div>
                <p className="text-xs text-muted-foreground">Atiestata XP, sasniegumus, sēriju un testa vēsturi.</p>
              </div>
              {apstiprinatDzesanu ? (
                <div className="flex gap-2">
                  <Poga
                    variants="destructive"
                    izmers="sm"
                    onClick={() => {
                      dzestProgresu();
                      setApstiprinatDzesanu(false);
                    }}
                  >
                    Jā, dzēst visu
                  </Poga>
                  <Poga variants="outline" izmers="sm" onClick={() => setApstiprinatDzesanu(false)}>
                    Atcelt
                  </Poga>
                </div>
              ) : (
                <Poga variants="outline" izmers="sm" onClick={() => setApstiprinatDzesanu(true)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                  Dzēst progresu
                </Poga>
              )}
            </KartasSaturs>
          </Karta>
        </CilnesSaturs>

        <CilnesSaturs value="sasniegumi">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SASNIEGUMI_SARAKSTS.map((s) => {
              const atblokets = stavoklis.sasniegumi.includes(s.id);
              return (
                <Karta key={s.id} className={cn(atblokets ? 'border-emerald-500/40' : 'opacity-75')}>
                  <KartasGalva className="flex-row items-start gap-3">
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                        atblokets ? 'bg-emerald-500/15 text-emerald-500' : 'bg-secondary text-muted-foreground',
                      )}
                    >
                      {atblokets ? <Trophy className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <KartasVirsraksts className="text-base">{s.nosaukums}</KartasVirsraksts>
                      </div>
                      <KartasApraksts>{s.apraksts}</KartasApraksts>
                      <div className="pt-1">
                        <Nozime variants={atblokets ? 'good' : 'secondary'}>
                          {atblokets ? (
                            <>
                              <Award className="h-3 w-3" />
                              Atbloķēts
                            </>
                          ) : (
                            'Vēl priekšā'
                          )}
                        </Nozime>
                      </div>
                    </div>
                  </KartasGalva>
                </Karta>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <Flame className="h-4 w-4 text-amber-500" />
            Sasniegumi tiek atbloķēti automātiski, pildot nodarbības, simulācijas un testus.
          </div>
        </CilnesSaturs>
      </Cilnes>
    </div>
  );
}
