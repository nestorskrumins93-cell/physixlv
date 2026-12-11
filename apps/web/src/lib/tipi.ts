export type SkolasKlase = '8. klase' | '9. klase' | '10.–12. klase';

export interface KlasesSadalaMeta {
  id: SkolasKlase;
  nosaukums: string;
  adrese: string;
  apraksts: string;
}

export const KLASES_SADALAS: KlasesSadalaMeta[] = [
  {
    id: '8. klase',
    nosaukums: '8. klase',
    adrese: '8',
    apraksts: 'Fizikas pamati, mērījumi, siltuma parādības, elektriskās ķēdes un optika.',
  },
  {
    id: '9. klase',
    nosaukums: '9. klase',
    adrese: '9',
    apraksts: 'Mehānika: kustība, paātrinājums, Ņūtona likumi, darbs, enerģija un jauda.',
  },
  {
    id: '10.–12. klase',
    nosaukums: '10.–12. klase',
    adrese: '10-12',
    apraksts: 'Ideāla gāze, svārstības, mehāniskie viļņi, skaņa un elektromagnētisms.',
  },
];

export interface TestaVestureIeraksts {
  datums: string;
  nosaukums: string;
  pareizi: number;
  kopa: number;
  procenti: number;
}

export interface TaguStatistika {
  ok: number;
  total: number;
}

export interface LietotajaStavoklis {
  vards: string;
  limenis: SkolasKlase;
  tema: 'dark' | 'light';
  xp: number;
  temasRedzetas: Record<string, Record<number, boolean>>;
  pabeigtas: string[];
  apmekletas: { marsruts: string; nosaukums: string }[];
  pedejaTema: string | null;
  pedejaisSolis: number;
  atrisinati: number;
  serija: number;
  labakaSerija: number;
  pedejaDiena: string;
  xpVesture: Record<string, number>;
  vesture: TestaVestureIeraksts[];
  atzimes: Record<string, TaguStatistika>;
  karogi: Record<string, boolean>;
  diena: Record<string, boolean>;
  sasniegumi: string[];
  labakaisTests: number;
  skolotajaLimenis: number;
  fontaIzmers: 'sm' | 'md' | 'lg';
  augstsKontrasts: boolean;
  samazinataKustiba: boolean;
  platsLasijums: boolean;
}

export interface SasniegumsApraksts {
  id: string;
  nosaukums: string;
  apraksts: string;
  parbaudit: (st: LietotajaStavoklis) => boolean;
}

export interface TemaKopsavilkums {
  id: string;
  nr: number;
  ikona: string;
  nosaukums: string;
  klase: SkolasKlase;
  sadala: string;
  apraksts: string;
  soluSkaits: number;
  brivieSoli: number[] | null;
  pilnigiBriva: boolean;
}

export interface SlaidsSaturs {
  virsraksts: string;
  formula?: string;
  teksts: string[];
}

export interface MiniJautajums {
  j: string;
  variants: string[];
  pareizs: number;
  skaidrojums: string;
}

export interface StandartaSolisSaturs {
  veids: 'standarta';
  nosaukums: string;
  sim?: { id: string; etikete: string };
  slaidi: SlaidsSaturs[];
  uzdevums: { teksts: string; atbilde: string };
  tests: MiniJautajums[];
}

export interface IpasaisSolisSaturs {
  veids: 'ipasais';
  nosaukums: string;
  kods: string;
}

export type SolisSaturs = StandartaSolisSaturs | IpasaisSolisSaturs;

export interface TemaSolis {
  indekss: number;
  nosaukums: string;
  blokets: boolean;
  saturs?: SolisSaturs;
}

export interface TemaDetalas {
  id: string;
  nr: number;
  ikona: string;
  nosaukums: string;
  klase: SkolasKlase;
  sadala: string;
  apraksts: string;
  brivieSoli: number[] | null;
  soli: TemaSolis[];
}

export interface SimulacijaMeta {
  id: string;
  ikona: string;
  nosaukums: string;
  apraksts: string;
  teorija: string;
  briva: boolean;
  bezLaika?: boolean;
  bloketa: boolean;
}

export type GrutibasPakape = 'viegla' | 'videja' | 'gruta';

export interface PubliskaisJautajums {
  id: string;
  tips: 'izvele' | 'skaitlis';
  jautajums: string;
  tema: string;
  varianti?: string[];
  vieniba?: string;
}

export interface TestaSesija {
  sesijasId: string;
  grutiba: GrutibasPakape;
  jautajumi: PubliskaisJautajums[];
}

export interface VienaJautajumaRezultats {
  pareizi: boolean;
  pareizaAtbilde: string;
  skaidrojums: string;
  padoms: string;
}

export interface TestaIesniegsanasRezultats {
  grutiba: GrutibasPakape;
  pareizi: number;
  kopa: number;
  procenti: number;
  rezultati: {
    jautajumaId: string;
    jautajums: string;
    tema: string;
    pareizi: boolean;
    pareizaAtbilde: string;
    skaidrojums: string;
    padoms: string;
  }[];
}

export interface DienasUzdevums {
  diena: string;
  jautajums: string;
  vieniba: string;
  tema: string;
}

export interface LietotajaStatuss {
  ok: boolean;
  id: string;
  epasts: string;
  premium: boolean;
  derigsLidz: string | null;
  admins: boolean;
}

export interface AdminLietotajaRinda {
  id: string;
  epasts: string;
  izveidots: string | null;
  premium: boolean;
  derigsLidz: string | null;
  avots: string | null;
}

export interface SkolotajsIeraksts {
  atslegas: string[];
  nosaukums: string;
  limeni: [string, string, string];
}

export interface KedesModulis {
  id: string;
  tips:
    | 'rezistors'
    | 'spuldze'
    | 'sledzis'
    | 'drosinatajs'
    | 'kondensators'
    | 'spole'
    | 'diode'
    | 'tilts'
    | 'ampermetrs';
  vertiba: number;
  atverts?: boolean;
  pargajis?: boolean;
}
