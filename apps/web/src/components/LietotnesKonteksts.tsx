'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiPieprasijums } from '@/lib/api-klients';
import {
  SASNIEGUMI_SARAKSTS,
  atjaunotDienu,
  dienasAtslega,
  ieladetStavokli,
  izveidotNoklusejumu,
  saglabatStavokli,
  saplustStavokli,
} from '@/lib/glabatuve';
import { iegutSupabaseKlientu, type SupabaseLietotajs } from '@/lib/supabase-klients';
import type { LietotajaStatuss, LietotajaStavoklis, SkolasKlase, TestaVestureIeraksts } from '@/lib/tipi';

export interface Pazinojums {
  id: number;
  teksts: string;
  tips: 'info' | 'good' | 'bad';
}

interface LietotnesKontekstaVertiba {
  stavoklis: LietotajaStavoklis;
  lietotajs: SupabaseLietotajs | null;
  statuss: LietotajaStatuss | null;
  ielade: boolean;
  pazinojumi: Pazinojums[];
  raditPazinojumu: (teksts: string, tips?: 'info' | 'good' | 'bad') => void;
  atjaunotStavokli: (mainitajs: (iepr: LietotajaStavoklis) => LietotajaStavoklis) => void;
  pievienotXp: (daudzums: number, iemesls?: string) => void;
  atzimetKarogu: (atslega: string, xp?: number, iemesls?: string) => void;
  atvertSoli: (temaId: string, solis: number, nosaukums?: string) => void;
  pabeigtTemu: (temaId: string) => void;
  ierakstitTestu: (ieraksts: TestaVestureIeraksts, punkti: number) => void;
  ierakstitTagu: (tema: string, pareizi: boolean) => void;
  saglabatDienu: (diena: string) => void;
  mainitTemu: (tema: 'dark' | 'light') => void;
  iestatitPieejamibu: (dala: Partial<Pick<LietotajaStavoklis, 'fontaIzmers' | 'augstsKontrasts' | 'samazinataKustiba' | 'platsLasijums'>>) => void;
  atjaunotVardu: (vards: string, limenis: SkolasKlase) => void;
  dzestProgresu: () => void;
  atjaunotStatusu: () => Promise<LietotajaStatuss | null>;
}

const Konteksts = createContext<LietotnesKontekstaVertiba | null>(null);

function pielietotDokumentaKlases(st: LietotajaStavoklis): void {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.classList.toggle('dark', st.tema === 'dark');
  el.setAttribute('data-theme', st.tema);
  el.classList.toggle('text-lg', st.fontaIzmers === 'lg');
  el.classList.toggle('text-sm', st.fontaIzmers === 'sm');
  el.classList.toggle('contrast-more', st.augstsKontrasts);
  el.classList.toggle('motion-reduce', st.samazinataKustiba);
}

function aprekinaSasniegumus(
  st: LietotajaStavoklis,
  pazino: (t: string, tips?: 'info' | 'good' | 'bad') => void,
): LietotajaStavoklis {
  const jauni: string[] = [];
  for (const s of SASNIEGUMI_SARAKSTS) {
    if (!st.sasniegumi.includes(s.id) && s.parbaudit(st)) {
      jauni.push(s.id);
      pazino(`Sasniegums atbloķēts: ${s.nosaukums}`, 'good');
    }
  }
  return jauni.length ? { ...st, sasniegumi: [...st.sasniegumi, ...jauni] } : st;
}

export function LietotnesNodrosinatajs({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [stavoklis, setStavoklis] = useState<LietotajaStavoklis>(() => izveidotNoklusejumu());
  const [lietotajs, setLietotajs] = useState<SupabaseLietotajs | null>(null);
  const [statuss, setStatuss] = useState<LietotajaStatuss | null>(null);
  const [ielade, setIelade] = useState(true);
  const [pazinojumi, setPazinojumi] = useState<Pazinojums[]>([]);
  const pazIdRef = useRef(1);
  const sinhTaimerisRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lietotajsRef = useRef<SupabaseLietotajs | null>(null);
  lietotajsRef.current = lietotajs;

  const raditPazinojumu = useCallback((teksts: string, tips: 'info' | 'good' | 'bad' = 'info') => {
    const id = pazIdRef.current++;
    setPazinojumi((iepr) => [...iepr, { id, teksts, tips }]);
    setTimeout(() => {
      setPazinojumi((iepr) => iepr.filter((p) => p.id !== id));
    }, 3400);
  }, []);

  const ieplanotMakonaSaglabasanu = useCallback((jauns: LietotajaStavoklis) => {
    if (!lietotajsRef.current) return;
    if (sinhTaimerisRef.current) clearTimeout(sinhTaimerisRef.current);
    sinhTaimerisRef.current = setTimeout(() => {
      void apiPieprasijums('/api/lietotaji/progress', {
        metode: 'PUT',
        kermenis: { dati: jauns },
      });
    }, 1500);
  }, []);

  const atjaunotStavokli = useCallback(
    (mainitajs: (iepr: LietotajaStavoklis) => LietotajaStavoklis) => {
      setStavoklis((iepr) => {
        const atjaunots = aprekinaSasniegumus(mainitajs(iepr), raditPazinojumu);
        saglabatStavokli(atjaunots);
        pielietotDokumentaKlases(atjaunots);
        ieplanotMakonaSaglabasanu(atjaunots);
        return atjaunots;
      });
    },
    [ieplanotMakonaSaglabasanu, raditPazinojumu],
  );

  const atjaunotStatusu = useCallback(async (): Promise<LietotajaStatuss | null> => {
    const atb = await apiPieprasijums<LietotajaStatuss>('/api/lietotaji/statuss');
    if (atb.ok && atb.dati) {
      setStatuss(atb.dati);
      return atb.dati;
    }
    return null;
  }, []);

  const ieladetMakonaProgresu = useCallback(async () => {
    const atb = await apiPieprasijums<{ ok: boolean; dati: Record<string, unknown> }>('/api/lietotaji/progress');
    if (atb.ok && atb.dati?.dati) {
      setStavoklis((iepr) => {
        const saplusts = saplustStavokli(iepr, atb.dati!.dati);
        saglabatStavokli(saplusts);
        pielietotDokumentaKlases(saplusts);
        return saplusts;
      });
    }
  }, []);

  useEffect(() => {
    const sakotnejais = atjaunotDienu(ieladetStavokli());
    saglabatStavokli(sakotnejais);
    pielietotDokumentaKlases(sakotnejais);
    setStavoklis(sakotnejais);

    const sb = iegutSupabaseKlientu();
    if (!sb) {
      setIelade(false);
      return;
    }

    const apstradatSesiju = async (u: SupabaseLietotajs | null) => {
      setLietotajs(u);
      if (u) {
        await Promise.all([atjaunotStatusu(), ieladetMakonaProgresu()]);
      } else {
        setStatuss(null);
      }
      setIelade(false);
    };

    void sb.auth.getSession().then(({ data }) => apstradatSesiju(data.session?.user ?? null));
    const { data: sub } = sb.auth.onAuthStateChange((notikums, sesija) => {
      if (notikums === 'PASSWORD_RECOVERY') {
        router.push('/konts?atjaunot=1');
      }
      void apstradatSesiju(sesija?.user ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
      if (sinhTaimerisRef.current) clearTimeout(sinhTaimerisRef.current);
    };
  }, [atjaunotStatusu, ieladetMakonaProgresu, router]);

  const pievienotXp = useCallback(
    (daudzums: number, iemesls?: string) => {
      if (daudzums <= 0) return;
      const sodiena = dienasAtslega();
      atjaunotStavokli((st) => ({
        ...st,
        xp: st.xp + daudzums,
        xpVesture: { ...st.xpVesture, [sodiena]: (st.xpVesture[sodiena] || 0) + daudzums },
      }));
      raditPazinojumu(`+${daudzums} XP${iemesls ? ` · ${iemesls}` : ''}`, 'good');
    },
    [atjaunotStavokli, raditPazinojumu],
  );

  const atzimetKarogu = useCallback(
    (atslega: string, xp = 0, iemesls?: string) => {
      let jaunsKarogs = false;
      atjaunotStavokli((st) => {
        if (st.karogi[atslega]) return st;
        jaunsKarogs = true;
        const sodiena = dienasAtslega();
        return {
          ...st,
          xp: st.xp + xp,
          xpVesture: xp > 0 ? { ...st.xpVesture, [sodiena]: (st.xpVesture[sodiena] || 0) + xp } : st.xpVesture,
          karogi: { ...st.karogi, [atslega]: true },
        };
      });
      if (jaunsKarogs && xp > 0) raditPazinojumu(`+${xp} XP${iemesls ? ` · ${iemesls}` : ''}`, 'good');
    },
    [atjaunotStavokli, raditPazinojumu],
  );

  const atvertSoli = useCallback(
    (temaId: string, solis: number, nosaukums?: string) => {
      atjaunotStavokli((st) => {
        const redzetas = st.temasRedzetas[temaId] || {};
        const pirmoreiz = !redzetas[solis];
        const sodiena = dienasAtslega();
        const xpDelta = pirmoreiz ? 2 : 0;
        const apmekletas = nosaukums
          ? [{ marsruts: `/tema/${temaId}/${solis}`, nosaukums }, ...st.apmekletas.filter((a) => a.marsruts !== `/tema/${temaId}/${solis}`)].slice(0, 6)
          : st.apmekletas;
        return {
          ...st,
          pedejaTema: temaId,
          pedejaisSolis: solis,
          xp: st.xp + xpDelta,
          xpVesture: xpDelta ? { ...st.xpVesture, [sodiena]: (st.xpVesture[sodiena] || 0) + xpDelta } : st.xpVesture,
          apmekletas,
          temasRedzetas: { ...st.temasRedzetas, [temaId]: { ...redzetas, [solis]: true } },
        };
      });
    },
    [atjaunotStavokli],
  );

  const pabeigtTemu = useCallback(
    (temaId: string) => {
      atjaunotStavokli((st) => {
        if (st.pabeigtas.includes(temaId)) return st;
        const sodiena = dienasAtslega();
        raditPazinojumu('+20 XP · Tēma pabeigta!', 'good');
        return {
          ...st,
          pabeigtas: [...st.pabeigtas, temaId],
          xp: st.xp + 20,
          xpVesture: { ...st.xpVesture, [sodiena]: (st.xpVesture[sodiena] || 0) + 20 },
        };
      });
    },
    [atjaunotStavokli, raditPazinojumu],
  );

  const ierakstitTestu = useCallback(
    (ieraksts: TestaVestureIeraksts, punkti: number) => {
      const sodiena = dienasAtslega();
      const xp = punkti * 3 + (ieraksts.procenti === 100 ? 10 : 0);
      atjaunotStavokli((st) => ({
        ...st,
        vesture: [ieraksts, ...st.vesture].slice(0, 30),
        atrisinati: st.atrisinati + punkti,
        labakaisTests: Math.max(st.labakaisTests, ieraksts.procenti),
        xp: st.xp + xp,
        xpVesture: xp > 0 ? { ...st.xpVesture, [sodiena]: (st.xpVesture[sodiena] || 0) + xp } : st.xpVesture,
      }));
      if (xp > 0) raditPazinojumu(`+${xp} XP · tests`, 'good');
    },
    [atjaunotStavokli, raditPazinojumu],
  );

  const ierakstitTagu = useCallback(
    (tema: string, pareizi: boolean) => {
      atjaunotStavokli((st) => {
        const esoss = st.atzimes[tema] || { ok: 0, total: 0 };
        return {
          ...st,
          atzimes: { ...st.atzimes, [tema]: { ok: esoss.ok + (pareizi ? 1 : 0), total: esoss.total + 1 } },
        };
      });
    },
    [atjaunotStavokli],
  );

  const saglabatDienu = useCallback(
    (diena: string) => {
      const sodiena = dienasAtslega();
      atjaunotStavokli((st) => ({
        ...st,
        atrisinati: st.atrisinati + 1,
        diena: { ...st.diena, [diena]: true },
        xp: st.xp + 15,
        xpVesture: { ...st.xpVesture, [sodiena]: (st.xpVesture[sodiena] || 0) + 15 },
      }));
      raditPazinojumu('+15 XP · Dienas uzdevums atrisināts!', 'good');
    },
    [atjaunotStavokli, raditPazinojumu],
  );

  const mainitTemu = useCallback(
    (tema: 'dark' | 'light') => atjaunotStavokli((st) => ({ ...st, tema })),
    [atjaunotStavokli],
  );

  const iestatitPieejamibu = useCallback(
    (dala: Partial<Pick<LietotajaStavoklis, 'fontaIzmers' | 'augstsKontrasts' | 'samazinataKustiba' | 'platsLasijums'>>) => {
      atjaunotStavokli((st) => ({ ...st, ...dala }));
    },
    [atjaunotStavokli],
  );

  const atjaunotVardu = useCallback(
    (vards: string, limenis: SkolasKlase) => {
      atjaunotStavokli((st) => ({ ...st, vards, limenis }));
      raditPazinojumu('Profils saglabāts', 'good');
    },
    [atjaunotStavokli, raditPazinojumu],
  );

  const dzestProgresu = useCallback(() => {
    const tukss = atjaunotDienu(izveidotNoklusejumu());
    saglabatStavokli(tukss);
    pielietotDokumentaKlases(tukss);
    setStavoklis(tukss);
    ieplanotMakonaSaglabasanu(tukss);
    raditPazinojumu('Progress nodzēsts', 'info');
  }, [ieplanotMakonaSaglabasanu, raditPazinojumu]);

  return (
    <Konteksts.Provider
      value={{
        stavoklis,
        lietotajs,
        statuss,
        ielade,
        pazinojumi,
        raditPazinojumu,
        atjaunotStavokli,
        pievienotXp,
        atzimetKarogu,
        atvertSoli,
        pabeigtTemu,
        ierakstitTestu,
        ierakstitTagu,
        saglabatDienu,
        mainitTemu,
        iestatitPieejamibu,
        atjaunotVardu,
        dzestProgresu,
        atjaunotStatusu,
      }}
    >
      {children}
    </Konteksts.Provider>
  );
}

export function izmantotLietotni(): LietotnesKontekstaVertiba {
  const k = useContext(Konteksts);
  if (!k) throw new Error('izmantotLietotni jāsauc LietotnesNodrosinatajs iekšienē.');
  return k;
}
