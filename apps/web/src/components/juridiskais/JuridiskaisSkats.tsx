'use client';

import Link from 'next/link';
import { Poga } from '@/components/ui/button';
import { Karta, KartasSaturs } from '@/components/ui/card';
import { Tabula, TabulasGalva, TabulasKermenis, TabulasRinda, TabulasTd, TabulasTh } from '@/components/ui/table';

const KONTAKT_EPASTS = 'nestorskrumins93@gmail.com';
const VIETNES_ADRESE = 'https://physixlv.com';
const SIKDATNU_ATSLEGA = 'physix:cookie_notice';

export function JuridiskaisSkats({ sadala }: { sadala: 'noteikumi' | 'privatums' | 'sikdatnes' }) {
  if (sadala === 'noteikumi') {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Lietošanas noteikumi</h1>
          <p className="text-sm text-muted-foreground">
            Spēkā no 2026. gada 4. decembra · Platforma <strong>Physix</strong> ({VIETNES_ADRESE})
          </p>
        </div>
        <Karta>
          <KartasSaturs className="space-y-4 pt-6 text-sm leading-relaxed">
            <h2 className="text-lg font-bold">1. Vispārīgie noteikumi</h2>
            <p>
              Physix ir tiešsaistes fizikas mācību platforma, kas piedāvā mācību tēmas, interaktīvas simulācijas,
              testus un palīgu uzdevumu risināšanā. Lietojot platformu vai izveidojot kontu, tu piekrīti šiem
              noteikumiem.
            </p>
            <h2 className="text-lg font-bold">2. Konts un vecuma ierobežojums</h2>
            <p>
              Platformas pamata saturs ir pieejams bez reģistrācijas. Lai izveidotu kontu mākoņa sinhronizācijai un
              abonementam, tev jābūt vismaz <strong>13 gadus</strong> vecam (vai jāsaņem vecāku/aizbildņu piekrišana).
              Tu esi atbildīgs par savas paroles drošību.
            </p>
            <h2 className="text-lg font-bold">3. Physix Pro abonements un apmaksa</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Plāni:</strong> Mēneša plāns (4,99 €/mēn) un Mācību gada plāns (29,99 €/gadā) eiro (EUR).
              </li>
              <li>
                <strong>Apmaksa:</strong> Abonementa iegāde notiek caur{' '}
                <a
                  href="https://jalatvia.lv/katalogs/physix"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  JA Latvia katalogu
                </a>
                . Pēc pasūtījuma apstiprināšanas piekļuve tiek aktivizēta tavam Physix konta e-pastam.
              </li>
              <li>
                <strong>Atcelšana:</strong> Abonementu vai tā pagarināšanu var atcelt jebkurā brīdī, rakstot uz{' '}
                <a href={`mailto:${KONTAKT_EPASTS}`} className="text-primary underline">
                  {KONTAKT_EPASTS}
                </a>
                .
              </li>
            </ul>
            <h2 className="text-lg font-bold">4. Atteikuma tiesības (ES patērētājiem)</h2>
            <p>
              Saskaņā ar ES patērētāju tiesību direktīvu pircējam ir 14 dienu atteikuma tiesības, izņemot gadījumu, kad
              piekrīti tūlītējai digitālā satura piekļuves uzsākšanai. Ja tehnisku iemeslu dēļ piekļuve nav
              aktivizējusies, sazinies ar mums.
            </p>
            <h2 className="text-lg font-bold">5. Intelektuālais īpašums un kontakti</h2>
            <p>
              Visi materiāli paredzēti personīgai mācīšanās vai skolotāju darba lietošanai. Saziņai:{' '}
              <a href={`mailto:${KONTAKT_EPASTS}`} className="text-primary underline">
                {KONTAKT_EPASTS}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/privatums" className="text-primary underline">
                Privātuma politika →
              </Link>
              <Link href="/sikdatnes" className="text-primary underline">
                Sīkdatņu politika →
              </Link>
            </div>
          </KartasSaturs>
        </Karta>
      </div>
    );
  }

  if (sadala === 'privatums') {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">Privātuma politika</h1>
          <p className="text-sm text-muted-foreground">
            Kā Physix apstrādā un aizsargā tavus datus saskaņā ar ES Vispārīgo datu aizsardzības regulu (VDAR / GDPR).
          </p>
        </div>
        <Karta>
          <KartasSaturs className="space-y-4 pt-6 text-sm leading-relaxed">
            <h2 className="text-lg font-bold">1. Datu pārzinis</h2>
            <p>
              Platformas <strong>Physix</strong> uzturētājs. Saziņai par datu aizsardzību:{' '}
              <a href={`mailto:${KONTAKT_EPASTS}`} className="text-primary underline">
                {KONTAKT_EPASTS}
              </a>
              .
            </p>
            <h2 className="text-lg font-bold">2. Apstrādātie dati</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Bez konta:</strong> Progress, XP un pieejamības iestatījumi glabājas pārlūkā (localStorage).
              </li>
              <li>
                <strong>Ar kontu:</strong> E-pasta adrese, lietotāja ID, mācību progress un abonementa statuss.
              </li>
              <li>
                <strong>Apmaksa:</strong> Abonementa pirkums un apmaksa notiek platformā JA Latvia
                (jalatvia.lv/katalogs/physix). Physix nekad neredz un neglabā tavas bankas kartes datus.
              </li>
            </ul>
            <h2 className="text-lg font-bold">3. Tavas tiesības</h2>
            <p>
              Tev ir tiesības piekļūt saviem datiem, tos labot, eksportēt vai pieprasīt konta dzēšanu, rakstot uz{' '}
              <a href={`mailto:${KONTAKT_EPASTS}`} className="text-primary underline">
                {KONTAKT_EPASTS}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/noteikumi" className="text-primary underline">
                Lietošanas noteikumi →
              </Link>
              <Link href="/sikdatnes" className="text-primary underline">
                Sīkdatņu politika →
              </Link>
            </div>
          </KartasSaturs>
        </Karta>
      </div>
    );
  }

  const atvertPazinojumu = () => {
    try {
      window.localStorage.removeItem(SIKDATNU_ATSLEGA);
    } catch {
      // Ignoret
    }
    window.dispatchEvent(new Event('physix-atvert-sikdatnes'));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold tracking-tight">Sīkdatņu un vietējās krātuves politika</h1>
        <p className="text-sm text-muted-foreground">Caurspīdīgs pārskats par to, ko Physix saglabā tavā pārlūkā.</p>
      </div>
      <Karta>
        <KartasSaturs className="space-y-4 pt-6 text-sm leading-relaxed">
          <h2 className="text-lg font-bold">1. Tikai tehniski nepieciešamā krātuve</h2>
          <p>
            Physix neizmanto reklāmas vai izsekošanas sīkdatnes. Tiek izmantota tikai pamatdarbībai nepieciešamā
            pārlūka krātuve:
          </p>
          <Tabula>
            <TabulasGalva>
              <TabulasRinda>
                <TabulasTh>Nosaukums</TabulasTh>
                <TabulasTh>Mērķis</TabulasTh>
                <TabulasTh>Tips</TabulasTh>
              </TabulasRinda>
            </TabulasGalva>
            <TabulasKermenis>
              <TabulasRinda>
                <TabulasTd className="font-mono text-xs">fizikalv:v2</TabulasTd>
                <TabulasTd>Mācību progress, XP, sērija, motīvs un pieejamības iestatījumi</TabulasTd>
                <TabulasTd>Nepieciešamā</TabulasTd>
              </TabulasRinda>
              <TabulasRinda>
                <TabulasTd className="font-mono text-xs">sb-*-auth-token</TabulasTd>
                <TabulasTd>Supabase konta sesijas uzturēšana</TabulasTd>
                <TabulasTd>Nepieciešamā</TabulasTd>
              </TabulasRinda>
              <TabulasRinda>
                <TabulasTd className="font-mono text-xs">physix:cookie_notice</TabulasTd>
                <TabulasTd>Atceras sīkdatņu paziņojuma izvēli</TabulasTd>
                <TabulasTd>Nepieciešamā</TabulasTd>
              </TabulasRinda>
            </TabulasKermenis>
          </Tabula>
          <Poga variants="outline" izmers="sm" onClick={atvertPazinojumu}>
            Parādīt paziņojumu vēlreiz
          </Poga>
        </KartasSaturs>
      </Karta>
    </div>
  );
}
