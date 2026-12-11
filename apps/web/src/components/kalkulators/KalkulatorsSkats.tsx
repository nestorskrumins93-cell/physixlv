'use client';

import { useState } from 'react';
import { ArrowRightLeft, Calculator } from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { Karta, KartasApraksts, KartasGalva, KartasSaturs, KartasVirsraksts } from '@/components/ui/card';
import { Ievade } from '@/components/ui/input';
import { Etikete } from '@/components/ui/label';
import { Izvele, IzvelesElements, IzvelesPoga, IzvelesSaturs, IzvelesVertiba } from '@/components/ui/select';
import { Cilnes, CilnesPoga, CilnesSaturs, CilnuSaraksts } from '@/components/ui/tabs';
import {
  FORMULAS,
  LIELUMI,
  formatetSkaitli,
  parsetSkaitli,
  rekinat,
  type AprekinaRezultats,
  type IevadaLielums,
} from '@/lib/aprekins';

function noklusejumaIevadi(formulaId: string): Record<string, { teksts: string; vieniba: string }> {
  const f = FORMULAS.find((x) => x.id === formulaId) || FORMULAS[0];
  const rez: Record<string, { teksts: string; vieniba: string }> = {};
  for (const [k, m] of Object.entries(f.mainigie)) {
    rez[k] = { teksts: '', vieniba: LIELUMI[m.daudzums].si };
  }
  return rez;
}

function FormuluKalkulators() {
  const { atzimetKarogu } = izmantotLietotni();
  const [formulaId, setFormulaId] = useState(FORMULAS[0].id);
  const formula = FORMULAS.find((f) => f.id === formulaId) || FORMULAS[0];
  const mainigoAtslegas = Object.keys(formula.mainigie);
  const [mekletais, setMekletais] = useState(mainigoAtslegas[0]);
  const [lauki, setLauki] = useState(() => noklusejumaIevadi(FORMULAS[0].id));
  const [izejasVieniba, setIzejasVieniba] = useState(LIELUMI[formula.mainigie[mainigoAtslegas[0]].daudzums].si);
  const [rezultats, setRezultats] = useState<AprekinaRezultats | null>(null);

  const mainitFormulu = (id: string) => {
    const f = FORMULAS.find((x) => x.id === id) || FORMULAS[0];
    const pirmais = Object.keys(f.mainigie)[0];
    setFormulaId(id);
    setMekletais(pirmais);
    setLauki(noklusejumaIevadi(id));
    setIzejasVieniba(LIELUMI[f.mainigie[pirmais].daudzums].si);
    setRezultats(null);
  };

  const mainitMekleto = (k: string) => {
    setMekletais(k);
    setIzejasVieniba(LIELUMI[formula.mainigie[k].daudzums].si);
    setRezultats(null);
  };

  const aprekinat = () => {
    const ievadi: Record<string, IevadaLielums> = {};
    for (const k of mainigoAtslegas) {
      if (k === mekletais) continue;
      const d = lauki[k] || { teksts: '', vieniba: LIELUMI[formula.mainigie[k].daudzums].si };
      ievadi[k] = { vertiba: parsetSkaitli(d.teksts), vieniba: d.vieniba };
    }
    const r = rekinat(formula.id, mekletais, ievadi, izejasVieniba);
    setRezultats(r);
    if (r.ok) atzimetKarogu('calc', 5, 'kalkulators');
  };

  const zinamie = mainigoAtslegas.filter((k) => k !== mekletais);
  const mekletaVienibas = Object.keys(LIELUMI[formula.mainigie[mekletais].daudzums].vienibas);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Karta className="lg:col-span-7">
        <KartasGalva>
          <KartasVirsraksts>Aprēķins ar formulu</KartasVirsraksts>
          <KartasApraksts>Izvēlies formulu, meklējamo lielumu un ievadi zināmos datus.</KartasApraksts>
        </KartasGalva>
        <KartasSaturs className="space-y-4">
          <div className="space-y-1.5">
            <Etikete>Formula</Etikete>
            <Izvele value={formula.id} onValueChange={mainitFormulu}>
              <IzvelesPoga>
                <IzvelesVertiba />
              </IzvelesPoga>
              <IzvelesSaturs>
                {FORMULAS.map((f) => (
                  <IzvelesElements key={f.id} value={f.id}>
                    {f.nosaukums} ({Object.values(f.vienadojumi)[0]})
                  </IzvelesElements>
                ))}
              </IzvelesSaturs>
            </Izvele>
          </div>

          <div className="space-y-1.5">
            <Etikete>Ko meklējam?</Etikete>
            <div className="flex flex-wrap gap-2">
              {mainigoAtslegas.map((k) => (
                <Poga
                  key={k}
                  izmers="sm"
                  variants={mekletais === k ? 'default' : 'outline'}
                  onClick={() => mainitMekleto(k)}
                >
                  {formula.mainigie[k].simbols} · {formula.mainigie[k].nosaukums}
                </Poga>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-secondary/40 px-3 py-2 font-mono text-sm">
            {formula.vienadojumi[mekletais]}
          </div>

          <div className="space-y-3">
            {zinamie.map((k) => {
              const m = formula.mainigie[k];
              const vienibuSaraksts = Object.keys(LIELUMI[m.daudzums].vienibas);
              const lauks = lauki[k] || { teksts: '', vieniba: LIELUMI[m.daudzums].si };
              return (
                <div key={k} className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                  <Etikete className="sm:col-span-4">
                    {m.nosaukums} ({m.simbols})
                  </Etikete>
                  <Ievade
                    className="sm:col-span-5"
                    inputMode="decimal"
                    placeholder="Ieraksti skaitli"
                    value={lauks.teksts}
                    onChange={(e) =>
                      setLauki((iepr) => ({
                        ...iepr,
                        [k]: { ...lauks, teksts: e.target.value },
                      }))
                    }
                  />
                  <div className="sm:col-span-3">
                    <Izvele
                      value={lauks.vieniba}
                      onValueChange={(v) =>
                        setLauki((iepr) => ({
                          ...iepr,
                          [k]: { ...lauks, vieniba: v },
                        }))
                      }
                    >
                      <IzvelesPoga>
                        <IzvelesVertiba />
                      </IzvelesPoga>
                      <IzvelesSaturs>
                        {vienibuSaraksts.map((v) => (
                          <IzvelesElements key={v} value={v}>
                            {v}
                          </IzvelesElements>
                        ))}
                      </IzvelesSaturs>
                    </Izvele>
                  </div>
                </div>
              );
            })}
          </div>

          {mekletaVienibas.length > 1 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
              <Etikete className="sm:col-span-4">Atbildes mērvienība</Etikete>
              <div className="sm:col-span-8">
                <Izvele value={izejasVieniba} onValueChange={setIzejasVieniba}>
                  <IzvelesPoga>
                    <IzvelesVertiba />
                  </IzvelesPoga>
                  <IzvelesSaturs>
                    {mekletaVienibas.map((v) => (
                      <IzvelesElements key={v} value={v}>
                        {v}
                      </IzvelesElements>
                    ))}
                  </IzvelesSaturs>
                </Izvele>
              </div>
            </div>
          ) : null}

          <Poga onClick={aprekinat}>
            <Calculator className="h-4 w-4" />
            Aprēķināt
          </Poga>
        </KartasSaturs>
      </Karta>

      <Karta className="lg:col-span-5">
        <KartasGalva>
          <KartasVirsraksts>Risinājums soli pa solim</KartasVirsraksts>
        </KartasGalva>
        <KartasSaturs>
          {!rezultats ? (
            <p className="text-sm text-muted-foreground">
              Ievadi lielumus un spied „Aprēķināt”, lai redzētu SI pārrēķinus un soli pa solim risinājumu.
            </p>
          ) : !rezultats.ok ? (
            <Nozime variants="bad" className="text-sm">
              {rezultats.kluda}
            </Nozime>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
                <div className="text-xs text-muted-foreground">Rezultāts</div>
                <div className="text-3xl font-extrabold text-emerald-500">
                  {formatetSkaitli(rezultats.vertiba)} {rezultats.vieniba}
                </div>
              </div>
              <ol className="space-y-2 text-sm">
                {rezultats.soli.map((s, i) => (
                  <li key={i} className="rounded-lg border border-border/70 bg-secondary/40 px-3 py-2">
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </KartasSaturs>
      </Karta>
    </div>
  );
}

function MervienibuParveidotajs() {
  const lielumuAtslegas = Object.keys(LIELUMI);
  const [daudzums, setDaudzums] = useState('speed');
  const vienibas = Object.keys(LIELUMI[daudzums].vienibas);
  const [noVienibas, setNoVienibas] = useState('km/h');
  const [uzVienibu, setUzVienibu] = useState('m/s');
  const [teksts, setTeksts] = useState('36');

  const mainitDaudzumu = (jauns: string) => {
    const sar = Object.keys(LIELUMI[jauns].vienibas);
    setDaudzums(jauns);
    setNoVienibas(sar[0]);
    setUzVienibu(sar[1] || sar[0]);
  };

  const sk = parsetSkaitli(teksts);
  const koefNo = LIELUMI[daudzums].vienibas[noVienibas] ?? 1;
  const koefUz = LIELUMI[daudzums].vienibas[uzVienibu] ?? 1;
  const rezultats = Number.isFinite(sk) ? (sk * koefNo) / koefUz : NaN;

  return (
    <Karta className="max-w-2xl">
      <KartasGalva>
        <KartasVirsraksts>SI mērvienību pārveidotājs</KartasVirsraksts>
        <KartasApraksts>Ātrs pārrēķins starp biežāk lietotajām fizikas mērvienībām.</KartasApraksts>
      </KartasGalva>
      <KartasSaturs className="space-y-4">
        <div className="space-y-1.5">
          <Etikete>Fizikālais lielums</Etikete>
          <Izvele value={daudzums} onValueChange={mainitDaudzumu}>
            <IzvelesPoga>
              <IzvelesVertiba />
            </IzvelesPoga>
            <IzvelesSaturs>
              {lielumuAtslegas.map((k) => (
                <IzvelesElements key={k} value={k}>
                  {LIELUMI[k].nosaukums}
                </IzvelesElements>
              ))}
            </IzvelesSaturs>
          </Izvele>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Etikete>Vērtība</Etikete>
            <Ievade inputMode="decimal" value={teksts} onChange={(e) => setTeksts(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Etikete>No</Etikete>
            <Izvele value={noVienibas} onValueChange={setNoVienibas}>
              <IzvelesPoga>
                <IzvelesVertiba />
              </IzvelesPoga>
              <IzvelesSaturs>
                {vienibas.map((v) => (
                  <IzvelesElements key={v} value={v}>
                    {v}
                  </IzvelesElements>
                ))}
              </IzvelesSaturs>
            </Izvele>
          </div>
          <div className="space-y-1.5">
            <Etikete>Uz</Etikete>
            <Izvele value={uzVienibu} onValueChange={setUzVienibu}>
              <IzvelesPoga>
                <IzvelesVertiba />
              </IzvelesPoga>
              <IzvelesSaturs>
                {vienibas.map((v) => (
                  <IzvelesElements key={v} value={v}>
                    {v}
                  </IzvelesElements>
                ))}
              </IzvelesSaturs>
            </Izvele>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-4">
          <ArrowRightLeft className="h-5 w-5 text-primary" />
          <div className="text-lg font-bold">
            {Number.isFinite(rezultats) ? `${formatetSkaitli(rezultats)} ${uzVienibu}` : 'Ieraksti derīgu skaitli'}
          </div>
        </div>
      </KartasSaturs>
    </Karta>
  );
}

export function KalkulatorsSkats() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Formulu kalkulators</h1>
        <p className="text-sm text-muted-foreground">
          Rēķini pēc fizikas formulām ar SI vienību pārrēķinu un soli pa solim skaidrojumu.
        </p>
      </div>

      <Cilnes defaultValue="formulas">
        <CilnuSaraksts>
          <CilnesPoga value="formulas">Formulas</CilnesPoga>
          <CilnesPoga value="mervienibas">Mērvienību pārveidotājs</CilnesPoga>
        </CilnuSaraksts>
        <CilnesSaturs value="formulas">
          <FormuluKalkulators />
        </CilnesSaturs>
        <CilnesSaturs value="mervienibas">
          <MervienibuParveidotajs />
        </CilnesSaturs>
      </Cilnes>
    </div>
  );
}
