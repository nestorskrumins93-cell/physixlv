import type { Metadata } from 'next';
import { LietotnesNodrosinatajs } from '@/components/LietotnesKonteksts';
import { SakneShell } from '@/components/SakneShell';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://physixlv.com'),
  title: 'Physix — Interaktīva fizikas mācību platforma',
  description: 'Interaktīva fizikas mācību platforma latviešu valodā: teorija, simulācijas, testi un skolotājs.',
  openGraph: {
    url: 'https://physixlv.com',
    title: 'Physix — Interaktīva fizikas mācību platforma',
    description: 'Interaktīva fizikas mācību platforma latviešu valodā: teorija, simulācijas, testi un skolotājs.',
    type: 'website',
  },
};

export default function SaknesIzkartojums({ children }: { children: React.ReactNode }) {
  return (
    <html lang="lv" className="dark" data-theme="dark">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <LietotnesNodrosinatajs>
          <SakneShell>{children}</SakneShell>
        </LietotnesNodrosinatajs>
      </body>
    </html>
  );
}
