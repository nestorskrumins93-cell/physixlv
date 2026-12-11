import type { TemasDati } from './temas-dati.js';

export const STANDARTA_TEMAS_8: TemasDati[] = [
  {
    id: 'siltums',
    nr: 2,
    ikona: 'flame',
    nosaukums: 'Siltums un termodinamika',
    klase: '8. klase',
    sadala: 'Siltumfizika',
    apraksts: 'Temperatūra, siltuma daudzums, agregātstāvokļi un termodinamika.',
    brivieSoli: [0],
    soli: [
      {
        veids: 'standarta',
        nosaukums: '1. Temperatūra un siltums',
        slaidi: [
          {
            virsraksts: 'Temperatūra',
            formula: 'T = t + 273',
            teksts: ['Temperatūra raksturo daļiņu vidējo kustības enerģiju. Mērvienības: °C un K.', 'Absolūtā nulle: 0 K = −273 °C.'],
          },
          {
            virsraksts: 'Siltuma pārnese',
            teksts: [
              'Siltumvadīšana: siltums plūst caur vielu, piemēram, karote karstā tējā.',
              'Konvekcija: siltums pārnesas ar šķidruma vai gaisa plūsmu.',
              'Starojums: siltums pārnesas ar stariem, piemēram, no Saules.',
            ],
          },
          {
            virsraksts: 'Siltuma daudzums',
            formula: 'Q = c·m·Δt',
            teksts: ['Q – džouls (J), c – J/(kg·°C), Δt – temperatūras izmaiņa.', 'Ūdenim īpatnējā siltumietilpība c = 4200 J/(kg·°C).'],
          },
        ],
        uzdevums: {
          teksts: '2 kg ūdens jāuzsilda no 20 °C līdz 70 °C (c = 4200 J/(kg·°C)). a) Cik siltuma vajag? b) Cik ilgi to dara 2 kW tējkanna (zudumus neņem vērā)?',
          atbilde: 'a) Q = c·m·Δt = 4200 · 2 · 50 = 420 000 J. b) t = Q / P = 420 000 / 2000 = 210 s.',
        },
        tests: [
          { j: 'Cik kelvinu ir 27 °C?', variants: ['27 K', '246 K', '300 K'], pareizs: 2, skaidrojums: 'T = 27 + 273 = 300 K.' },
          { j: 'Kā siltums nonāk no Saules līdz Zemei?', variants: ['Ar starojumu', 'Ar siltumvadīšanu', 'Ar konvekciju'], pareizs: 0, skaidrojums: 'Kosmosa vakuumā nav vielas, tāpēc siltums var izplatīties tikai ar starojumu.' },
          { j: 'Cik siltuma vajag 1 kg ūdens sasildīšanai par 10 °C?', variants: ['4200 J', '42 000 J', '420 000 J'], pareizs: 1, skaidrojums: 'Q = 4200 · 1 · 10 = 42 000 J.' },
        ],
      },
      {
        veids: 'standarta',
        nosaukums: '2. Agregātstāvokļi',
        slaidi: [
          {
            virsraksts: 'Trīs agregātstāvokļi',
            teksts: ['Ciets: daļiņas sakārtotas un tikai svārstās.', 'Šķidrs: daļiņas kustas, bet paliek tuvu viena otrai.', 'Gāzveida: daļiņas brīvi lido un aizpilda visu tilpumu.'],
          },
          {
            virsraksts: 'Fāžu pārejas',
            teksts: ['Ledus kūst pie 0 °C, ūdens vārās pie 100 °C.', 'Pārejas laikā temperatūra nemainās (grafikā – plato).'],
          },
          {
            virsraksts: 'Kausēšana un iztvaikošana',
            formula: 'Q = λ·m  ·  Q = L·m',
            teksts: ['Ledum kausēšanas siltums λ = 330 000 J/kg. Ūdenim iztvaikošanas siltums L ≈ 2 300 000 J/kg.', 'Fāzu pārejas laikā siltums pārrauj daļiņu saites, temperatūra nemainās.'],
          },
        ],
        uzdevums: {
          teksts: '2 kg ledus 0 °C temperatūrā jāizkausē (λ = 330 000 J/kg). a) Cik siltuma vajag? b) Cik ilgi to dara 2 kW sildītājs?',
          atbilde: 'a) Q = λ·m = 330 000 · 2 = 660 000 J. b) t = Q / P = 660 000 / 2000 = 330 s.',
        },
        tests: [
          { j: 'Kādā temperatūrā ūdens vārās normālā spiedienā?', variants: ['100 °C', '0 °C', '212 °C'], pareizs: 0, skaidrojums: 'Normālā atmosfēras spiedienā ūdens vārās 100 °C temperatūrā.' },
          { j: 'Kas notiek ar temperatūru, kamēr ledus kūst?', variants: ['Nemainās', 'Pieaug', 'Samazinās'], pareizs: 0, skaidrojums: 'Visa pievadītā enerģija aiziet kristālrežģa sairšanai, tāpēc temperatūra paliek 0 °C.' },
          { j: 'Cik siltuma vajag 3 kg ledus izkausēšanai (λ = 330 000 J/kg)?', variants: ['330 000 J', '990 000 J', '110 000 J'], pareizs: 1, skaidrojums: 'Q = λ · m = 330 000 · 3 = 990 000 J.' },
        ],
      },
      {
        veids: 'standarta',
        nosaukums: '3. Termodinamikas pamati',
        sim: { id: 'gaze', etikete: 'Atvērt ideālās gāzes simulāciju' },
        slaidi: [
          {
            virsraksts: 'Iekšējā enerģija',
            teksts: ['U – daļiņu kustības un mijiedarbības enerģija.', 'To var mainīt, veicot darbu (berze, saspiešana) vai ar siltuma pārnesi.', 'Jo augstāka T, jo lielāka U.'],
          },
          {
            virsraksts: 'Pirmais termodinamikas likums',
            formula: 'ΔU = Q + A',
            teksts: ['Q – ķermenim pievadītais siltums, A – darbs, kas veikts pār ķermeni.', 'Enerģija netiek zaudēta, tikai pārvērsta.'],
          },
          {
            virsraksts: 'Siltuma dzinējs',
            formula: 'η = (Q₁ − Q₂) / Q₁',
            teksts: ['Q₁ – siltums no sildītāja, Q₂ – siltums dzesētājam. Derīgais darbs A = Q₁ − Q₂.', 'η nekad nesasniedz 100 %.'],
          },
        ],
        uzdevums: {
          teksts: 'Siltuma dzinējs saņem 500 J no sildītāja un atdod 300 J dzesētājam. a) Cik liels ir derīgais darbs? b) Cik liela ir lietderība?',
          atbilde: 'a) A = Q₁ − Q₂ = 500 − 300 = 200 J. b) η = A / Q₁ = 200 / 500 = 0,4 = 40 %.',
        },
        tests: [
          { j: 'Gāze saņem 80 J siltuma un 20 J darba. Cik liela ir ΔU?', variants: ['60 J', '100 J', '1600 J'], pareizs: 1, skaidrojums: 'ΔU = Q + A = 80 + 20 = 100 J.' },
          { j: 'Kā var palielināt iekšējo enerģiju bez sildīšanas?', variants: ['Veicot darbu, piemēram, saspiežot gāzi', 'Atdzesējot', 'Nav iespējams'], pareizs: 0, skaidrojums: 'Veicot mehānisko darbu pār ķermeni (saspiežot vai berzējot), tā iekšējā enerģija pieaug.' },
          { j: 'Dzinējam Q₁ = 1000 J un Q₂ = 700 J. Cik liela ir η?', variants: ['30 %', '70 %', '300 %'], pareizs: 0, skaidrojums: 'Derīgais darbs ir 1000 − 700 = 300 J, tāpēc η = 300 / 1000 = 30 %.' },
        ],
      },
    ],
  },
  {
    id: 'elektriba',
    nr: 3,
    ikona: 'bolt',
    nosaukums: 'Elektrība (Oma likums)',
    klase: '8. klase',
    sadala: 'Elektrība',
    apraksts: 'Strāva, spriegums, Oma likums, virknes un paralēlais slēgums.',
    brivieSoli: [0],
    soli: [
      {
        veids: 'standarta',
        nosaukums: '1. Strāva un spriegums',
        slaidi: [
          { virsraksts: 'Elektriskā strāva', formula: 'I = q / t', teksts: ['I – ampērs (A), q – kulons (C), t – sekunde (s).', '1 A = 1 C katrā sekundē.'] },
          { virsraksts: 'Spriegums un mērinstrumenti', teksts: ['Ampērmetrs mēra strāvu (A) un tiek slēgts virknē.', 'Voltmetrs mēra spriegumu (V) un tiek slēgts paralēli.', 'Spriegums (U) rada strāvu. Avots, piemēram, baterija, uztur spriegumu.'] },
          { virsraksts: 'Elektriskā ķēde', teksts: ['Avots: baterija vai akumulators dod spriegumu.', 'Patērētājs: spuldze vai rezistors izmanto enerģiju.', 'Slēdzis un vadi aizver ķēdi, lai plūstu strāva.'] },
        ],
        uzdevums: { teksts: 'Vadā 20 s laikā cauri iziet lādiņš 60 C. a) Cik liela ir strāva? b) Cik lādiņa iziet 5 s laikā?', atbilde: 'a) I = q / t = 60 / 20 = 3 A. b) q = I · t = 3 · 5 = 15 C.' },
        tests: [
          { j: 'Kā slēdz ampērmetru ķēdē?', variants: ['Virknē', 'Paralēli', 'Nav svarīgi'], pareizs: 0, skaidrojums: 'Lai izmērītu strāvu caur elementu, visai strāvai jāplūst caur ampērmetru — tāpēc to slēdz virknē.' },
          { j: 'Cik liela ir strāva, ja 10 s laikā iziet 50 C?', variants: ['5 A', '500 A', '0,2 A'], pareizs: 0, skaidrojums: 'I = q / t = 50 / 10 = 5 A.' },
          { j: 'Kādā vienībā mēra spriegumu?', variants: ['Voltos (V)', 'Ampēros (A)', 'Omos (Ω)'], pareizs: 0, skaidrojums: 'Spriegumu mēra voltos (V), strāvu ampēros (A), pretestību omos (Ω).' },
        ],
      },
      {
        veids: 'standarta',
        nosaukums: '2. Oma likums',
        slaidi: [
          { virsraksts: 'Pretestība', teksts: ['R – pretestība, mērvienība omi (Ω).', 'Garāks vads → lielāka R. Resnāks vads → mazāka R.', 'R atkarīga arī no materiāla.'] },
          { virsraksts: 'Oma likums', formula: 'I = U / R', teksts: ['Trīs formas: I = U / R, U = I · R, R = U / I.'] },
          { virsraksts: 'Ko rāda grafiks?', teksts: ['I(U) grafiks ir taisne: I ~ U.', 'Spriegums ×2 → strāva ×2.', 'Pretestība ×2 → strāva ÷2.'] },
        ],
        uzdevums: { teksts: 'Spuldzes pretestība ir 40 Ω, tā pieslēgta 12 V avotam. a) Cik liela ir strāva? b) Kāds spriegums vajadzīgs strāvai 0,6 A?', atbilde: 'a) I = U / R = 12 / 40 = 0,3 A. b) U = I · R = 0,6 · 40 = 24 V.' },
        tests: [
          { j: 'U = 10 V, R = 5 Ω. Cik liela ir strāva?', variants: ['50 A', '2 A', '0,5 A'], pareizs: 1, skaidrojums: 'I = U / R = 10 / 5 = 2 A.' },
          { j: 'Caur rezistoru plūst 3 A pie 12 V. Cik liela ir pretestība?', variants: ['4 Ω', '36 Ω', '0,25 Ω'], pareizs: 0, skaidrojums: 'R = U / I = 12 / 3 = 4 Ω.' },
          { j: 'Spriegumu palielina 2 reizes, R nemainās. Kā mainās strāva?', variants: ['Palielinās 2 reizes', 'Samazinās 2 reizes', 'Nemainās'], pareizs: 0, skaidrojums: 'Pie nemainīgas pretestības strāva ir tieši proporcionāla spriegumam.' },
        ],
      },
      {
        veids: 'standarta',
        nosaukums: '3. Slēgumi un jauda',
        sim: { id: 'circuit', etikete: 'Atvērt elektriskās ķēdes simulāciju' },
        slaidi: [
          { virsraksts: 'Virknes slēgums', formula: 'R = R₁ + R₂', teksts: ['Strāva visur vienāda: I = I₁ = I₂. Spriegumi saskaitās: U = U₁ + U₂.', 'Ja viena spuldze izdziest, izslēdzas visa ķēde.'] },
          { virsraksts: 'Paralēlais slēgums', formula: '1/R = 1/R₁ + 1/R₂', teksts: ['Kopējā pretestība ir mazāka par katru atsevišķo. Spriegums vienāds: U = U₁ = U₂. Strāvas saskaitās: I = I₁ + I₂.', 'Ja viena spuldze izdziest, otra spīd tālāk.'] },
          { virsraksts: 'Elektriskā jauda', formula: 'P = U·I', teksts: ['P – vati (W). Piemērs: 230 V un 0,5 A → P = 115 W.', 'Enerģija: W = P·t.'] },
        ],
        uzdevums: { teksts: 'Divi rezistori 10 Ω un 20 Ω slēgti virknē pie 12 V. a) Cik liela ir kopējā pretestība? b) Cik liela ir strāva?', atbilde: 'a) R = R₁ + R₂ = 10 + 20 = 30 Ω. b) I = U / R = 12 / 30 = 0,4 A.' },
        tests: [
          { j: 'Divi 6 Ω rezistori slēgti virknē. Cik liela ir kopējā pretestība?', variants: ['3 Ω', '12 Ω', '36 Ω'], pareizs: 1, skaidrojums: 'Virknē pretestības saskaita: R = 6 + 6 = 12 Ω.' },
          { j: 'Kādā slēgumā strāva visos elementos ir vienāda?', variants: ['Virknes slēgumā', 'Paralēlajā slēgumā', 'Nevienā'], pareizs: 0, skaidrojums: 'Virknes slēgumā ir tikai viens ceļš, tāpēc visur plūst vienāda strāva.' },
          { j: 'Cik liela ir jauda, ja U = 12 V un I = 2 A?', variants: ['6 W', '14 W', '24 W'], pareizs: 2, skaidrojums: 'P = U · I = 12 · 2 = 24 W.' },
        ],
      },
    ],
  },
  {
    id: 'optika',
    nr: 4,
    ikona: 'eye',
    nosaukums: 'Optika',
    klase: '8. klase',
    sadala: 'Optika',
    apraksts: 'Atstarošanās, laušana un lēcas.',
    brivieSoli: [0],
    soli: [
      {
        veids: 'standarta',
        nosaukums: '1. Gaisma un atstarošanās',
        slaidi: [
          { virsraksts: 'Kas ir gaisma?', formula: 'c ≈ 300 000 km/s', teksts: ['Gaisma ir elektromagnētiskais vilnis. Homogēnā vidē tā izplatās taisni.', 'Ātrāk par gaismu vakuumā nekas nekustas.'] },
          { virsraksts: 'Ēnas un aptumsumi', teksts: ['Ēna – apgabals, kurā gaisma nenonāk, jo to aizsedz necaurspīdīgs ķermenis.', 'Saules aptumsums: Mēness nonāk starp Sauli un Zemi un met uz Zemi ēnu.', 'Mēness aptumsums: Zeme nonāk starp Sauli un Mēnesi, un Mēness nonāk Zemes ēnā.'] },
          { virsraksts: 'Atstarošanās likums', formula: 'α = β', teksts: ['Krišanas leņķis ir vienāds ar atstarošanās leņķi.', 'Plakanā spogulī attēls ir šķietams un tikpat liels kā priekšmets, tikpat tālu aiz spoguļa, cik priekšmets priekšā.'] },
        ],
        uzdevums: { teksts: 'Gaismas stars krīt uz plakanu spoguli 35° leņķī pret normāli. a) Cik liels ir atstarošanās leņķis? b) Cik liels ir leņķis starp krītošo un atstaroto staru?', atbilde: 'a) β = α = 35°. b) α + β = 35° + 35° = 70°.' },
        tests: [
          { j: 'Cik liels ir gaismas ātrums vakuumā?', variants: ['Apmēram 300 km/s', 'Apmēram 300 000 km/s', 'Apmēram 340 m/s'], pareizs: 1, skaidrojums: 'Gaismas ātrums vakuumā ir c ≈ 300 000 km/s (jeb 3·10⁸ m/s).' },
          { j: 'Cilvēks stāv 2 m no plakana spoguļa. Cik tālu no viņa ir attēls?', variants: ['2 m', '4 m', '1 m'], pareizs: 1, skaidrojums: 'Attēls ir 2 m aiz spoguļa, tātad attālums no cilvēka līdz attēlam ir 2 + 2 = 4 m.' },
          { j: 'Krišanas leņķis ir 40°. Cik liels ir atstarošanās leņķis?', variants: ['20°', '40°', '80°'], pareizs: 1, skaidrojums: 'Pēc atstarošanās likuma β = α = 40°.' },
        ],
      },
      {
        veids: 'standarta',
        nosaukums: '2. Gaismas laušana',
        sim: { id: 'refraction', etikete: 'Atvērt gaismas laušanas simulāciju' },
        slaidi: [
          { virsraksts: 'Kas ir laušana?', teksts: ['Gaisma maina virzienu, pārejot no vienas vides citā, jo gaismas ātrums vidēs ir atšķirīgs.', 'Piemērs: karotīte glāzē ar ūdeni izskatās salauzta.', 'Blīvākā vidē (n lielāks) stars noliecas tuvāk normālei.'] },
          { virsraksts: 'Laušanas koeficients', formula: 'n = c / v', teksts: ['Gaiss 1,0; ūdens 1,33; stikls 1,5; dimants 2,4.', 'n ir bezizmēra lielums, vienmēr n ≥ 1.'] },
          { virsraksts: 'Pilnīgā iekšējā atstarošanās', teksts: ['Notiek, kad gaisma pāriet no blīvākas vides retākā un krišanas leņķis ir lielāks par robežleņķi.', 'Pielietojums: optiskā šķiedra, kur gaisma atstarojas no sienām un nonāk galā.', 'Izmanto interneta kabeļos un medicīnas endoskopos.'] },
        ],
        uzdevums: { teksts: 'Dimanta laušanas koeficients ir n = 2,4, stikla n = 1,5 (c = 300 000 km/s). a) Cik liels ir gaismas ātrums dimantā? b) Cik liels ir gaismas ātrums stiklā?', atbilde: 'a) v = c / n = 300 000 / 2,4 = 125 000 km/s. b) v = c / n = 300 000 / 1,5 = 200 000 km/s.' },
        tests: [
          { j: 'Gaismas ātrums vidē ir 150 000 km/s. Cik liels ir n?', variants: ['0,5', '2', '150 000'], pareizs: 1, skaidrojums: 'n = c / v = 300 000 / 150 000 = 2.' },
          { j: 'Gaisma pāriet no gaisa stiklā. Kā tā noliecas?', variants: ['Tuvāk normālei', 'Tālāk no normāles', 'Nenoliecas'], pareizs: 0, skaidrojums: 'Stikls ir optiski blīvāks par gaisu, tāpēc stars pievirzās tuvāk normālei.' },
          { j: 'Kur izmanto pilnīgo iekšējo atstarošanos?', variants: ['Plakanajos spoguļos', 'Optiskajā šķiedrā', 'Ēnu veidošanā'], pareizs: 1, skaidrojums: 'Optiskajā šķiedrā gaismas impulss pilnīgi atstarojas no iekšējām sieniņām un aiziet tālu bez zudumiem.' },
        ],
      },
      {
        veids: 'standarta',
        nosaukums: '3. Lēcas',
        slaidi: [
          { virsraksts: 'Lēcu veidi', teksts: ['Savācējlēca: biezāka vidū, savāc paralēlus starus fokusā, dod reālus un šķietamus attēlus.', 'Izkliedētājlēca: plānāka vidū, izkliedē starus, dod šķietamus samazinātus attēlus.', 'Fokuss F – punkts, kur savācas paralēli stari.'] },
          { virsraksts: 'Lēcas formula', formula: '1/F = 1/d + 1/f', teksts: ['F – fokusa attālums, d – attālums līdz priekšmetam, f – attālums līdz attēlam.', 'Visi mērījumi metros (m).'] },
          { virsraksts: 'Optiskā jauda', formula: 'D = 1 / F', teksts: ['Mērvienība dioptrija (dptr). F = 0,5 m → D = 2 dptr.', 'Savācējlēcai D > 0, izkliedētājlēcai D < 0. Brilles koriģē tuvredzību vai tālredzību.'] },
        ],
        uzdevums: { teksts: 'Savācējlēcas fokusa attālums ir F = 0,2 m. Priekšmets atrodas 0,3 m no lēcas. a) Cik liela ir lēcas optiskā jauda? b) Cik tālu no lēcas atrodas attēls?', atbilde: 'a) D = 1 / F = 1 / 0,2 = 5 dptr. b) 1/f = 1/0,2 − 1/0,3 = 5 − 3,33 = 1,67, tātad f = 0,6 m.' },
        tests: [
          { j: 'Lēcas fokusa attālums ir 0,5 m. Cik liela ir optiskā jauda?', variants: ['0,5 dptr', '2 dptr', '5 dptr'], pareizs: 1, skaidrojums: 'D = 1 / F = 1 / 0,5 = 2 dptr.' },
          { j: 'Kur savācējlēca savāc paralēlus starus?', variants: ['Fokusā', 'Bezgalībā', 'Uz lēcas virsmas'], pareizs: 0, skaidrojums: 'Paralēli stari pēc iziešanas caur savācējlēcu krustojas fokusā.' },
          { j: 'F = 10 cm, priekšmets 20 cm no lēcas. Cik tālu ir attēls?', variants: ['10 cm', '20 cm', '30 cm'], pareizs: 1, skaidrojums: '1/f = 1/10 − 1/20 = 1/20, tātad f = 20 cm (pie 2F attēls ir tikpat tālu).' },
        ],
      },
    ],
  },
];
