export interface SimMeta {
  id: string;
  ikona: string;
  nosaukums: string;
  apraksts: string;
  teorija: string;
  briva: boolean;
  bezLaika?: boolean;
}

export const SIMULACIJU_DATI: SimMeta[] = [
  {
    id: 'freefall',
    ikona: 'drop',
    nosaukums: 'Brīvā krišana',
    apraksts: 'Maini augstumu un gravitācijas paātrinājumu — vēro, kā mainās krišanas laiks.',
    teorija: 'h = g·t²/2 · v = g·t',
    briva: true,
  },
  {
    id: 'motion',
    ikona: 'rocket',
    nosaukums: 'Vienmērīga un paātrināta kustība',
    apraksts: 'Salīdzini vienmērīgu un paātrinātu kustību vienā grafikā un uz vienas trases.',
    teorija: 's = v₀·t + a·t²/2 · v = v₀ + a·t',
    briva: true,
  },
  {
    id: 'newton',
    ikona: 'force',
    nosaukums: 'Ņūtona likumi',
    apraksts: 'Spēks, berze un masa — vēro paātrinājumu pēc a = (F − F_b)/m.',
    teorija: 'F_kop = m·a · a = (F − F_b)/m',
    briva: true,
  },
  {
    id: 'circuit',
    ikona: 'circuit',
    nosaukums: 'Elektriskā ķēde (DC / AC)',
    apraksts: 'Pievieno rezistorus, spuldzes, slēdžus, drošinātāju, kondensatoru, spoli vai diodi — virknē vai paralēli, līdzstrāvā un maiņstrāvā.',
    teorija: 'I = U / Z · P = U·I',
    briva: true,
    bezLaika: true,
  },
  {
    id: 'incline',
    ikona: 'incline',
    nosaukums: 'Slīpā plakne',
    apraksts: 'Smaguma spēka komponentes, berze un slīdēšana lejup pa plakni.',
    teorija: 'F∥ = mg·sin α · F_b = μ·mg·cos α',
    briva: false,
  },
  {
    id: 'pendulum',
    ikona: 'pendulum',
    nosaukums: 'Svārsts',
    apraksts: 'Maini auklas garumu un gravitāciju — pārbaudi, ka periods nav atkarīgs no masas.',
    teorija: 'T = 2π·√(L / g)',
    briva: false,
  },
  {
    id: 'refraction',
    ikona: 'eye',
    nosaukums: 'Gaismas laušana',
    apraksts: 'Snelliusa likums un pilnīga iekšējā atstarošanās starp divām vidēm.',
    teorija: 'n₁·sin α = n₂·sin β',
    briva: false,
  },
  {
    id: 'waves',
    ikona: 'wave',
    nosaukums: 'Viļņi',
    apraksts: 'Frekvence, amplitūda un viļņa garums: λ = v / f.',
    teorija: 'λ = v / f · T = 1 / f',
    briva: false,
  },
  {
    id: 'gaze',
    ikona: 'gas',
    nosaukums: 'Ideālā gāze',
    apraksts: 'Maini temperatūru, tilpumu un gāzes daudzumu — redzi, kā mainās spiediens un iekšējā enerģija.',
    teorija: 'pV = νRT · U = (i/2)·νRT',
    briva: false,
    bezLaika: true,
  },
];
