export interface IzvelesJautajums {
  id: string;
  tips: 'izvele';
  jautajums: string;
  varianti: string[];
  skaidrojums: string;
  tema: string;
}

export interface SkaitlaJautajums {
  id: string;
  tips: 'skaitlis';
  jautajums: string;
  atbilde: number;
  vieniba: string;
  skaidrojums: string;
  tema: string;
}

export type JautajumsDati = IzvelesJautajums | SkaitlaJautajums;

const izvele = (id: string, jautajums: string, varianti: string[], skaidrojums: string, tema: string): IzvelesJautajums => ({
  id,
  tips: 'izvele',
  jautajums,
  varianti,
  skaidrojums,
  tema,
});

export const PAMATU_JAUTAJUMI: IzvelesJautajums[] = [
  izvele('p1', 'Kā sauc priekšmetu, piemēram, bumbu vai galdu?', ['Fizikālais ķermenis', 'Viela', 'Fizikālā parādība', 'Fizikālais lielums'], 'Priekšmetu ar savu formu un izmēriem sauc par fizikālo ķermeni.', 'Pamati'),
  izvele('p2', 'Kura fizikas nozare pēta atbalsi?', ['Skaņa', 'Gaisma', 'Magnētisms', 'Siltums'], 'Atbalss ir skaņas parādība — skaņa atstarojas no šķēršļa.', 'Nozares'),
  izvele('p3', 'Kādā mērvienībā mēra masu?', ['Kilograms (kg)', 'Metrs (m)', 'Sekunde (s)', 'Grāds pēc Celsija (°C)'], 'Masas mērvienība ir kilograms.', 'Lielumi'),
  izvele('p4', 'Ar ko mēra temperatūru?', ['Termometrs', 'Svari', 'Lineāls', 'Hronometrs'], 'Temperatūru mēra ar termometru.', 'Lielumi'),
  izvele('p5', 'Ar ko sākas fizikālā pētīšana?', ['Novērojums', 'Secinājums', 'Eksperiments', 'Hipotēze'], 'Pētīšana sākas ar novērojumu: ko es redzu?', 'Metode'),
  izvele('p6', 'Starp 0 un 10 cm lineālam ir 100 iedaļas. Cik liela ir viena iedaļa?', ['0,1 cm jeb 1 mm', '1 cm', '0,01 cm', '10 mm'], '10 cm : 100 = 0,1 cm = 1 mm.', 'Mērījumi'),
  izvele('p7', 'Kurš no šiem ir viela?', ['Ūdens', 'Galds', 'Bumba', 'Zibens'], 'Viela ir tas, no kā ķermenis ir veidots: ūdens, koks, dzelzs.', 'Pamati'),
  izvele('p8', 'Kurš no šiem ir fizikāla parādība?', ['Kušana', 'Zīmulis', 'Dzelzs', 'Galds'], 'Parādība ir pārmaiņa dabā — kušana, krišana, zibens.', 'Pamati'),
  izvele('p9', 'Kāpēc zibeni redzam agrāk nekā dzirdam pērkonu?', ['Gaisma izplatās daudz ātrāk nekā skaņa', 'Zibens ir skaļāks par pērkonu', 'Skaņa izplatās ātrāk nekā gaisma', 'Pērkons rodas vēlāk par zibeni'], 'Gaisma ~300 000 km/s, skaņa tikai ~340 m/s.', 'Pamati'),
  izvele('p10', 'Kāpēc ledus peld uz ūdens?', ['Ledus blīvums ir mazāks nekā ūdenim', 'Ledus ir auksts', 'Ūdens ir smagāks par visu', 'Ledus ir caurspīdīgs'], 'Ledus blīvums (~917 kg/m³) ir mazāks nekā ūdenim (1000 kg/m³).', 'Pamati'),
  izvele('p11', 'Kura nozare pēta kompasa adatas darbību?', ['Magnētisms', 'Siltums', 'Skaņa', 'Mehānika'], 'Kompass darbojas pateicoties Zemes magnētiskajam laukam.', 'Nozares'),
  izvele('p12', 'Pie kuras nozares pieder ēna uz sienas?', ['Gaisma', 'Skaņa', 'Siltums', 'Elektrība'], 'Ēna rodas, jo gaisma izplatās taisnā līnijā un ķermenis to aizsedz.', 'Nozares'),
  izvele('p13', 'No kā sastāv mērījuma rezultāts?', ['No skaitļa un mērvienības', 'Tikai no skaitļa', 'Tikai no mērvienības', 'No instrumenta nosaukuma'], 'Bez mērvienības skaitlis nav mērījums: 25 kas? cm vai m?', 'Lielumi'),
  izvele('p14', 'Kāpēc plakana papīra lapa krīt lēnāk par grāmatu?', ['Gaiss to stipri bremzē', 'Zeme to nepievelk', 'Tā ir ļoti viegla un tāpēc nekrīt', 'Tai nav masas'], 'Lapai ir liels laukums, un gaiss to bremzē. Bez gaisa abi kristu vienlaikus.', 'Metode'),
];

export const FORMULU_JAUTAJUMI: IzvelesJautajums[] = [
  izvele('f1', 'Kuru formulu izmanto ātruma aprēķinam, ja zināms ceļš un laiks?', ['v = s / t', 'v = s · t', 'v = t / s', 'v = s + t'], 'Ātrums ir ceļš, kas veikts vienā laika vienībā: v = s / t.', 'Formulas'),
  izvele('f2', 'Kura formula izsaka Ņūtona otro likumu?', ['F = m · a', 'F = m / a', 'F = a / m', 'F = m + a'], 'Spēks ir masa, kas reizināta ar paātrinājumu.', 'Formulas'),
  izvele('f3', 'Kā aprēķina mehānisko darbu?', ['A = F · s', 'A = F / s', 'A = s / F', 'A = F + s'], 'Darbs ir spēks, kas reizināts ar ceļu spēka virzienā.', 'Formulas'),
  izvele('f4', 'Kā aprēķina jaudu?', ['P = A / t', 'P = A · t', 'P = t / A', 'P = A + t'], 'Jauda parāda, cik liels darbs veikts vienā sekundē.', 'Formulas'),
  izvele('f5', 'Kura formula dod kinētisko enerģiju?', ['E = m · v² / 2', 'E = m · v', 'E = m · a / 2', 'E = m² · v'], 'Enerģija ir proporcionāla ātruma kvadrātam.', 'Formulas'),
  izvele('f6', 'Kā izsaka Oma likumu?', ['I = U / R', 'I = U · R', 'I = R / U', 'I = U + R'], 'Strāva ir proporcionāla spriegumam un apgriezti proporcionāla pretestībai.', 'Formulas'),
];
