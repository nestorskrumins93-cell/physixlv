export type SkolasKlase = '8. klase' | '9. klase' | '10.–12. klase';

export interface SlaidsDati {
  virsraksts: string;
  formula?: string;
  teksts: string[];
}

export interface MiniJautajumsDati {
  j: string;
  variants: string[];
  pareizs: number;
  skaidrojums: string;
}

export interface StandartaSolisSaturs {
  veids: 'standarta';
  nosaukums: string;
  sim?: { id: string; etikete: string };
  slaidi: SlaidsDati[];
  uzdevums: { teksts: string; atbilde: string };
  tests: MiniJautajumsDati[];
}

export interface IpasaisSolisSaturs {
  veids: 'ipasais';
  nosaukums: string;
  kods: string;
}

export type SolisSaturs = StandartaSolisSaturs | IpasaisSolisSaturs;

export interface TemasDati {
  id: string;
  nr: number;
  ikona: string;
  nosaukums: string;
  klase: SkolasKlase;
  sadala: string;
  apraksts: string;
  brivieSoli: number[] | null;
  soli: SolisSaturs[];
}

export const TEMAS_PAMATI: TemasDati = {
  id: 'ko-maca-fizika',
  nr: 1,
  ikona: 'atom',
  nosaukums: 'Ko māca fizika?',
  klase: '8. klase',
  sadala: 'Pamati',
  apraksts: 'Dabas parādības, mērījumi un pirmais eksperiments.',
  brivieSoli: null,
  soli: [
    { veids: 'ipasais', nosaukums: 'Trīs jautājumi', kods: 't1:jautajumi' },
    { veids: 'ipasais', nosaukums: 'Fizika pēta dabu', kods: 't1:skirosana' },
    { veids: 'ipasais', nosaukums: 'Fizikas nozares', kods: 't1:nozares' },
    { veids: 'ipasais', nosaukums: 'Kura nozare?', kods: 't1:atbilstiba' },
    { veids: 'ipasais', nosaukums: 'Lielumi un mērvienības', kods: 't1:mervienibas' },
    { veids: 'ipasais', nosaukums: 'Kā nolasīt mērījumu?', kods: 't1:lineals' },
    { veids: 'ipasais', nosaukums: 'Kā fiziķi pēta dabu', kods: 't1:metode' },
    { veids: 'ipasais', nosaukums: 'Mini-eksperiments', kods: 't1:eksperiments' },
    { veids: 'ipasais', nosaukums: 'Pārbaudi sevi', kods: 't1:tests' },
    { veids: 'ipasais', nosaukums: 'Ko atcerēties', kods: 't1:kopsavilkums' },
  ],
};

export const TEMA_IDEALA_GAZE: TemasDati = {
  id: 'ideala-gaze',
  nr: 8,
  ikona: 'gas',
  nosaukums: 'Ideāla gāze un iekšējā enerģija',
  klase: '10.–12. klase',
  sadala: 'Siltumfizika',
  apraksts: 'Gāzes modelis, stāvokļa vienādojums, brīvības pakāpes un iekšējā enerģija ar interaktīvu simulāciju.',
  brivieSoli: [0, 1],
  soli: [
    { veids: 'ipasais', nosaukums: 'Gāzes modelis', kods: 't8:modelis' },
    { veids: 'ipasais', nosaukums: 'Lielumi un konstantes', kods: 't8:konstantes' },
    { veids: 'ipasais', nosaukums: 'Pārveidojumi SI vienībās', kods: 't8:si' },
    { veids: 'ipasais', nosaukums: 'Stāvokļa vienādojums', kods: 't8:stavoklis' },
    { veids: 'ipasais', nosaukums: 'Enerģija', kods: 't8:energija' },
    { veids: 'ipasais', nosaukums: 'Vienatomu un divatomu gāzes', kods: 't8:pakapes' },
    { veids: 'ipasais', nosaukums: 'Iekšējās enerģijas formulas', kods: 't8:formulas' },
    { veids: 'ipasais', nosaukums: 'Eksperimentē ar simulāciju', kods: 't8:izaicinajumi' },
    { veids: 'ipasais', nosaukums: 'Pārbaudi sevi', kods: 't8:tests' },
    { veids: 'ipasais', nosaukums: 'Ko atcerēties', kods: 't8:kopsavilkums' },
  ],
};
