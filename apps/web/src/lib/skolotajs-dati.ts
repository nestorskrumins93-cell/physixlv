import { atslegasVardsSakrit, FORMULAS, notiritDiakritiku } from './aprekins';
import type { SkolotajsIeraksts } from './tipi';

export const SKOLOTAJS_ZINAS: SkolotajsIeraksts[] = [
  {
    atslegas: ['kermen', 'viela', 'paradib', 'fizikals prieksmet', 'fizikalais prieksmet'],
    nosaukums: 'Ķermenis, viela, parādība',
    limeni: [
      'Fizikālais ķermenis ir priekšmets (galds, bumba). Viela ir tas, no kā tas ir veidots (koks, dzelzs). Parādība ir pārmaiņa dabā (kušana, krišana).',
      'Piemērs: glāze ir ķermenis, stikls — viela. Ledus gabals ir ķermenis, ledus — viela, bet tā kušana — parādība. Biežākā kļūda ir sajaukt ķermeni ar vielu.',
      'Fizika pēta parādības, kurās viela nemainās par citu vielu. Ja viela pārvēršas citā (piem., rūsēšana), to pēta ķīmija.',
    ],
  },
  {
    atslegas: ['nozar', 'mehanik', 'ko maca fizika', 'kas ir fizika', 'ko peta'],
    nosaukums: 'Fizikas nozares',
    limeni: [
      'Fizika pēta dabu. Nozares: mehānika (kustība un spēki), siltums, skaņa, gaisma, elektrība un magnētisms.',
      'Daudzas parādības pieder vairākām nozarēm: zibens ir gan elektrība, gan gaisma, gan skaņa.',
      'Vēlāk apgūsi arī optiku, svārstības un viļņus, atomu un kodolfiziku — tās izaug no šīm pamata nozarēm.',
    ],
  },
  {
    atslegas: ['mervien', 'lielum', 'mera', 'meri', 'merij', 'si sistem', 'instrument'],
    nosaukums: 'Lielumi un mērvienības',
    limeni: [
      'Fizikālais lielums ir īpašība, ko var izmērīt: garums (m), masa (kg), laiks (s), temperatūra (°C). Mērījumam vienmēr ir skaitlis un mērvienība.',
      'Bez mērvienības skaitlis nav mērījums: 25 — centimetri vai metri? Garumu mēra ar lineālu, masu ar svariem, laiku ar hronometru, temperatūru ar termometru.',
      'Fizikā izmanto SI sistēmu: metrs, kilograms, sekunde, kelvins (ikdienā — °C), ampērs. Pirms aprēķiniem mērvienības pārvērš SI.',
    ],
  },
  {
    atslegas: ['parverst', 'parveid', 'km/h', 'kelvin', 'celsij', 'g/cm', 'cik metr', 'cik sekund', 'cik gram', 'cik kilovat'],
    nosaukums: 'Mērvienību pārrēķini',
    limeni: [
      'Ātrums: no km/h uz m/s dala ar 3,6 (piem., 36 km/h = 10 m/s), bet no m/s uz km/h reizina ar 3,6. Garums: 1 km = 1000 m, 1 m = 100 cm = 1000 mm.',
      'Laiks: 1 min = 60 s, 1 h = 3600 s. Masa: 1 t = 1000 kg, 1 kg = 1000 g. Temperatūra: T(K) = t(°C) + 273.',
      'Blīvums: 1 g/cm³ = 1000 kg/m³. Tilpums: 1 L = 1 dm³ = 0,001 m³. Priedēkļi: kilo (k) = ×1000, mili (m) = :1000.',
    ],
  },
  {
    atslegas: ['iedal', 'skala', 'lineal', 'precizitat', 'nolas'],
    nosaukums: 'Skalas iedaļas vērtība',
    limeni: [
      'Iedaļas vērtība ir attālums starp divām blakus svītriņām. No 0 līdz 1 cm ir 10 iedaļas, tātad viena iedaļa ir 0,1 cm = 1 mm.',
      'Formula: iedaļas vērtība = (lielākais skaitlis − mazākais skaitlis) : iedaļu skaits starp tiem.',
      'Nolasot: novieto priekšmetu pie nulles, skaties taisni no augšas, noskaiti veselos centimetrus un tad iedaļas. Precizitāte ir pusiedaļa.',
    ],
  },
  {
    atslegas: ['hipotez', 'eksperiment', 'novero', 'petis', 'zinatnisk'],
    nosaukums: 'Pētīšanas metode',
    limeni: [
      'Fiziķi pēta dabu četros soļos: novērojums, hipotēze, eksperiments, secinājums.',
      'Piemērs: novērojums — ledus peld. Hipotēze — ledus ir vieglāks par tikpat daudz ūdens. Eksperiments — nosver vienādus tilpumus. Secinājums — ledus blīvums ir mazāks.',
      'Hipotēze var izrādīties nepareiza, un arī tas ir vērtīgs rezultāts: tā mēs atmetam kļūdainus skaidrojumus.',
    ],
  },
  {
    atslegas: ['atrum', 'cik atr', 'brauc', 'kustib', 'cel', 'attalum', 'vidēj', 'videj'],
    nosaukums: 'Ātrums un vienmērīga kustība',
    limeni: [
      'Ātrums parāda, cik tālu ķermenis nokļūst vienā laika vienībā. Formula: v = s / t (no tās: ceļš s = v · t, laiks t = s / v).',
      'Piemērs: 200 m 10 s laikā → v = 200 / 10 = 20 m/s. Lai km/h pārvērstu m/s, dala ar 3,6.',
      'Šī formula dod vidējo ātrumu. Vienmērīgā kustībā ātrums nemainās, bet nevienmērīgā mainās, un tad runā par paātrinājumu.',
    ],
  },
  {
    atslegas: ['paatr', 'uzņem atrum', 'bremz', 'ātruma izmain', 'atruma izmain'],
    nosaukums: 'Paātrinājums',
    limeni: [
      'Paātrinājums rāda, cik ātri mainās ātrums. Formula: a = Δv / t = (v − v₀) / t.',
      'Ja auto 5 s laikā palielina ātrumu no 0 līdz 10 m/s, tad a = 10 / 5 = 2 m/s².',
      'Mērvienība m/s² nozīmē: ātrums mainās par tik m/s katrā sekundē. Brīvās krišanas paātrinājums uz Zemes ir g ≈ 9,81 m/s².',
    ],
  },
  {
    atslegas: ['spek', 'newton', 'nuton', 'niuton', 'rezultejos'],
    nosaukums: 'Spēks un Ņūtona 2. likums',
    limeni: [
      'Spēks maina ķermeņa kustību vai formu. To mēra ņūtonos (N). Ņūtona 2. likums: F = m · a.',
      'Jo lielāka masa, jo grūtāk to paātrināt. Ja m = 5 kg un a = 2 m/s², tad F = 10 N.',
      '1 N ir spēks, kas 1 kg masai dod paātrinājumu 1 m/s². Ja darbojas vairāki spēki, rēķina to rezultējošo (vienā virzienā saskaita, pretējos atņem).',
    ],
  },
  {
    atslegas: ['inerc', 'berz', 'slid', '1. likum', 'pirmais likum', '3. likum', 'tresais likum'],
    nosaukums: 'Inerce, berze un Ņūtona 1. un 3. likums',
    limeni: [
      'Inerce ir ķermeņa īpašība saglabāt mieru vai vienmērīgu taisnlīnijas kustību, ja uz to nedarbojas spēki (Ņūtona 1. likums). Tāpēc bremzējot pasažieri liecas uz priekšu.',
      'Berzes spēks F_b = μ · N vienmēr bremzē kustību starp saskares virsmām. Bez berzes mēs nevarētu ne staigāt, ne bremzēt.',
      'Ņūtona 3. likums: spēki vienmēr rodas pāros — vienādi lieli un pretēji vērsti (F₁ = −F₂), bet darbojas uz dažādiem ķermeņiem.',
    ],
  },
  {
    atslegas: ['masa', 'svars', 'svaru', 'svara', 'svaram', 'smagum', 'sver', 'atskirib', 'starpib'],
    nosaukums: 'Masa un svars',
    limeni: [
      'Masa m (kg) ir nemainīga ķermeņa īpašība. Svars P (N) ir spēks, ar kādu ķermenis spiež uz balstu vai nostiepj piekari.',
      'Smaguma spēks uz Zemes: F_sm = m · g, kur g ≈ 9,81 m/s². Uz Mēness tava masa būtu tāda pati, bet svars — 6 reizes mazāks!',
      'Bezsvara stāvoklī (brīvi krītot) masa saglabājas, bet svars ir nulle, jo ķermenis nespiež uz balstu.',
    ],
  },
  {
    atslegas: ['spiedien', 'paskal', 'laukum', 'atmosfer', 'hidrostatisk'],
    nosaukums: 'Spiediens',
    limeni: [
      'Spiediens rāda, cik liels spēks darbojas uz vienu laukuma vienību: p = F / S. Mēra paskālos (Pa = N/m²).',
      'Jo mazāks laukums pie tā paša spēka, jo lielāks spiediens — tāpēc nazis ir ass un slēpes negrimst sniegā.',
      'Šķidruma spiediens dziļumā h ir p = ρ · g · h. Normāls atmosfēras spiediens ir ap 101 325 Pa.',
    ],
  },
  {
    atslegas: ['darb', 'dzoul', 'lietderib'],
    nosaukums: 'Mehāniskais darbs un lietderība',
    limeni: [
      'Mehānisko darbu veic tad, kad spēks pārvieto ķermeni: A = F · s. Mēra džoulos (J).',
      'Ja turot smagu somu stāvi uz vietas (s = 0), mehāniskais darbs ir 0!',
      'Lietderības koeficients η = (A_der / A_pat) · 100 % vienmēr ir mazāks par 100 % berzes un siltuma zudumu dēļ.',
    ],
  },
  {
    atslegas: ['jaud', 'vat', 'kilovat'],
    nosaukums: 'Jauda',
    limeni: [
      'Jauda rāda, cik ātri tiek veikts darbs: P = A / t. Mēra vatos (W).',
      'Ja 100 J darbs veikts 5 s laikā, P = 100 / 5 = 20 W.',
      '1 W = 1 J/s. Kustībai var rakstīt arī P = F · v.',
    ],
  },
  {
    atslegas: ['kinetisk', 'potencial', 'energ', 'nezudam', 'augstum'],
    nosaukums: 'Enerģija un tās nezūdamība',
    limeni: [
      'Kinētiskā enerģija: E_k = m · v² / 2. Potenciālā enerģija: E_p = m · g · h. Mēra džoulos (J).',
      'Kinētiskajā enerģijā ātrums ir kvadrātā: divreiz lielāks ātrums dod četrreiz lielāku enerģiju.',
      'Enerģija nerodas no nekā un nepazūd, tā tikai pāriet no viena veida citā (krītot E_p pārvēršas par E_k).',
    ],
  },
  {
    atslegas: ['bliv', 'peld', 'nogrim', 'tilpum', 'arhimed', 'celtspek'],
    nosaukums: 'Blīvums un peldēšana',
    limeni: [
      'Blīvums: ρ = m / V. Ledus blīvums (~917 kg/m³) ir mazāks par ūdens blīvumu (~1000 kg/m³), tāpēc ledus peld.',
      'Ķermenis šķidrumā peld, ja tā blīvums ir mazāks par šķidruma blīvumu. Arhimēda spēks: F_A = ρ_šķ · g · V.',
      'Pārrēķins: 1 g/cm³ = 1000 kg/m³.',
    ],
  },
  {
    atslegas: ['oma likum', 'strav', 'spriegum', 'pretest', 'elektr', 'kede', 'virkne', 'paralel', 'amper', 'volt', 'diode', 'tilts'],
    nosaukums: 'Elektrība un Oma likums',
    limeni: [
      'Oma likums: I = U / R, kur U — spriegums (V), R — pretestība (Ω), I — strāva (A).',
      'Virknes slēgumā I = I₁ = I₂ un R = R₁ + R₂. Paralēlā slēgumā U = U₁ = U₂ un 1/R = 1/R₁ + 1/R₂. Diožu tilts pārvērš maiņstrāvu (AC) par līdzstrāvu (DC).',
      'Elektriskā jauda P = U · I un darbs A = U · I · t.',
    ],
  },
  {
    atslegas: ['brivas krisan', 'krisan', 'krit', 'nokrit', 'gravit', 'pievilk'],
    nosaukums: 'Brīvā krišana un gravitācija',
    limeni: [
      'Brīvi krītošs ķermenis kustas ar g ≈ 9,81 m/s²: v = g · t.',
      'Augstums h = g · t² / 2. Bez gaisa pretestības visi ķermeņi krīt vienādi neatkarīgi no masas.',
      'Lapa krīt lēnāk tikai gaisa pretestības dēļ.',
    ],
  },
  {
    atslegas: ['ideal', 'gaz', 'gazes modelis', 'molekul', 'haotisk'],
    nosaukums: 'Ideāla gāze',
    limeni: [
      'Ideāla gāze ir modelis: molekulas ir sīki punkti, kas nepievelkas un tikai elastīgi atsitas.',
      'Reāla gāze ir kā ideāla, ja tā ir reta (zems spiediens) un karsta. Koncentrācija n = N / V.',
      'Molekulu kustība ir haotiska, un spiedienu rada molekulu sitieni pret sieniņām.',
    ],
  },
  {
    atslegas: ['stavokl', 'vienadojum', 'pv', 'nrt', 'bolcman', 'gazu konstant', 'avogadro', 'mol'],
    nosaukums: 'Stāvokļa vienādojums',
    limeni: [
      'Ideālas gāzes stāvokļa vienādojums: pV = νRT.',
      'Citas formas: pV = (m/M)·RT = N·k·T. Konstantes: R = 8,31 J/(mol·K), N_A = 6,02·10²³ mol⁻¹. T = t + 273.',
      'Uzdevumos pārvērs SI: 1 L = 10⁻³ m³, 1 kPa = 10³ Pa, 1 g = 10⁻³ kg.',
    ],
  },
  {
    atslegas: ['ieksej', 'energij', 'brivibas', 'vienatom', 'divatom', 'izotermisk'],
    nosaukums: 'Iekšējā enerģija',
    limeni: [
      'Ideālas gāzes iekšējā enerģija: U = (i/2)·ν·R·T. Tā atkarīga no T un ν, nevis no V.',
      'Brīvības pakāpes i: vienatomu 3, divatomu 5, daudzatomu 6. Izmaiņa: ΔU = (i/2)·ν·R·ΔT.',
      'Izotermiskā procesā T nemainās, tāpēc ideālas gāzes U arī nemainās.',
    ],
  },
  {
    atslegas: ['siltum', 'temperat', 'agregat', 'kusan', 'iztvaik', 'termodinamik', 'dzinej'],
    nosaukums: 'Siltums un termodinamika',
    limeni: [
      'Siltuma daudzums: Q = c·m·Δt. Temperatūra kelvinos: T = t + 273.',
      'Ledus kūst pie 0 °C (Q = λ·m), ūdens vārās pie 100 °C (Q = L·m).',
      'Pirmais termodinamikas likums: ΔU = Q + A. Dzinēja lietderība η = (Q₁ − Q₂) / Q₁ < 100 %.',
    ],
  },
  {
    atslegas: ['viln', 'svarst', 'frekvenc', 'periods', 'amplitud', 'garenviln', 'skersviln', 'atbalss', 'skana'],
    nosaukums: 'Svārstības un viļņi',
    limeni: [
      'Periods T (s), frekvence f = 1 / T (Hz). Viļņa ātrums: v = λ·f.',
      'Matemātiskā svārsta periods T = 2π√(L/g) nav atkarīgs no masas.',
      'Skaņa gaisā (~340 m/s) ir garenvilnis un neizplatās vakuumā.',
    ],
  },
  {
    atslegas: ['optik', 'atstaro', 'lausan', 'leca', 'fokuss', 'dioptrij', 'spogul', 'stars', 'prizm'],
    nosaukums: 'Optika un lēcas',
    limeni: [
      'Gaisma vakuumā: ~300 000 km/s. Atstarošanās likums: α = β.',
      'Laušanas koeficients n = c / v. Snelliusa likums: n₁·sin α = n₂·sin β.',
      'Plānās lēcas formula: 1/F = 1/d + 1/f, optiskā jauda D = 1/F.',
    ],
  },
  {
    atslegas: ['magnet', 'indukcij', 'ampera', 'lorenc', 'transformat', 'generator', 'kompas', 'spol'],
    nosaukums: 'Magnētisms un elektromagnētisms',
    limeni: [
      'Magnētam ir N un S poli. Strāva vadā rada magnētisko lauku.',
      'Ampēra spēks: F = B·I·l. Indukciju B mēra teslās (T).',
      'Elektromagnētiskā indukcija: ε = ΔΦ / Δt. Transformators: U₁/U₂ = N₁/N₂.',
    ],
  },
  {
    atslegas: ['atom', 'kodol', 'radioaktiv', 'pussabruk', 'fotoefekt', 'kvant', 'foton'],
    nosaukums: 'Atoma un kodolfizika',
    limeni: [
      'Atoms sastāv no kodola (protoni + neitroni) un elektroniem.',
      'Radioaktivitāte: α, β, γ starojums. Pussabrukšanas periodā T_½ sabrūk puse kodolu.',
      'Fotona enerģija E = h · f, kodolenerģija E = Δm · c².',
    ],
  },
  {
    atslegas: ['visas formulas', 'kadas formulas', 'formulu sarakst', 'galvenas formulas'],
    nosaukums: 'Galvenās fizikas formulas',
    limeni: [
      'Mehānika: v = s/t, a = Δv/t, F = m·a, F_sm = m·g, p = m·v, ρ = m/V, p = F/S, A = F·s, P = A/t, E_k = mv²/2.',
      'Siltums un gāze: Q = cmΔt, T = t + 273, pV = νRT, U = (i/2)νRT. Elektrība: I = U/R, P = U·I.',
      'Viļņi un optika: f = 1/T, v = λf, 1/F = 1/d + 1/f. Vari arī ierakstīt uzdevumu ar skaitļiem!',
    ],
  },
];

export function atrastSkolotajaZinas(teksts: string): { ieraksts: SkolotajsIeraksts; punkti: number }[] {
  const norm = notiritDiakritiku(teksts);
  const vardi = norm.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  const rezultati: { ieraksts: SkolotajsIeraksts; punkti: number }[] = [];
  for (const ieraksts of SKOLOTAJS_ZINAS) {
    const p = novertetIerakstu(ieraksts, norm, vardi);
    if (p > 0) rezultati.push({ ieraksts, punkti: p });
  }
  return rezultati.sort((a, b) => b.punkti - a.punkti);
}

function novertetIerakstu(ieraksts: SkolotajsIeraksts, norm: string, vardi: string[]): number {
  let sc = 0;
  const nosNorm = notiritDiakritiku(ieraksts.nosaukums);
  for (const k of ieraksts.atslegas) {
    const kn = notiritDiakritiku(k);
    if (atslegasVardsSakrit(norm, kn)) {
      sc += kn.includes(' ') ? 5 : 3;
      if (nosNorm.includes(kn)) sc += 2;
    }
  }
  if (sc === 0 && vardi.length) sc = novertetVarduSakritibu(ieraksts, vardi);
  return sc;
}

function novertetVarduSakritibu(ieraksts: SkolotajsIeraksts, vardi: string[]): number {
  let sc = 0;
  const viss = notiritDiakritiku(`${ieraksts.nosaukums} ${ieraksts.atslegas.join(' ')} ${ieraksts.limeni[0]}`);
  const tekstaVardi = viss.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
  for (const w of vardi) {
    if (w.length < 4) continue;
    const sakne = w.slice(0, Math.min(w.length, 5));
    if (ieraksts.atslegas.some((k) => notiritDiakritiku(k).startsWith(sakne))) sc += 1.5;
    else if (tekstaVardi.some((tw) => tw.slice(0, 4) === w.slice(0, 4))) sc += 0.5;
  }
  return sc;
}

export function atrastFormuluPadomu(teksts: string): string {
  const norm = notiritDiakritiku(teksts);
  if (!/formula|aprekina|rekin|izrekin|atrast|mervienib|ka dabut/.test(norm)) return '';
  const sakrit = FORMULAS.filter(
    (f) => norm.includes(notiritDiakritiku(f.nosaukums).slice(0, 4)) || Object.values(f.atslegas).some((ks) => ks.some((k) => atslegasVardsSakrit(norm, k))),
  );
  if (!sakrit.length) return '';
  return sakrit.slice(0, 2).map((f) => `${Object.values(f.vienadojumi)[0]} (${f.nosaukums})`).join(' · ');
}
