'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  Bot,
  Calculator,
  ClipboardCheck,
  Diamond,
  Flame,
  FlaskConical,
  Home,
  Menu,
  Moon,
  Shield,
  Sun,
  Trophy,
  User,
} from 'lucide-react';
import { izmantotLietotni } from '@/components/LietotnesKonteksts';
import { Nozime } from '@/components/ui/badge';
import { Poga } from '@/components/ui/button';
import { SanuPanelaSaturs, SanuPanelis } from '@/components/ui/sheet';
import { iegutLimeni } from '@/lib/glabatuve';
import { cn } from '@/lib/utils';

const SIKDATNU_ATSLEGA = 'physix:cookie_notice';

const NAV_SAITES = [
  { href: '/', nosaukums: 'Sākums', Ikona: Home },
  { href: '/temas', nosaukums: 'Nodarbības', Ikona: BookOpen },
  { href: '/simulacijas', nosaukums: 'Simulācijas', Ikona: FlaskConical },
  { href: '/uzdevumi', nosaukums: 'Uzdevumi un testi', Ikona: ClipboardCheck },
  { href: '/skolotajs', nosaukums: 'Fizikas skolotājs', Ikona: Bot },
  { href: '/kalkulators', nosaukums: 'Formulu kalkulators', Ikona: Calculator },
  { href: '/profils', nosaukums: 'Mans profils', Ikona: Trophy },
  { href: '/abonements', nosaukums: 'Physix Pro', Ikona: Diamond },
];

function parveidotMantojumaHash(hash: string): string | null {
  const tirs = hash.replace(/^#\/?/, '').trim();
  if (!tirs) return null;
  if (tirs === 'simulacijas/mainstrava') return '/simulacijas/circuit';
  if (tirs === 'admin') return '/administrators';
  if (tirs === 'sasniegumi') return '/profils?sadala=sasniegumi';
  return `/${tirs}`;
}

export function SakneShell({ children }: { children: React.ReactNode }) {
  const cels = usePathname() || '/';
  const router = useRouter();
  const { stavoklis, lietotajs, statuss, pazinojumi, mainitTemu } = izmantotLietotni();
  const [izvelneAtverta, setIzvelneAtverta] = useState(false);
  const [raditSikdatnes, setRaditSikdatnes] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#/')) {
      const merkis = parveidotMantojumaHash(hash);
      if (merkis) router.replace(merkis);
    }
    try {
      if (!window.localStorage.getItem(SIKDATNU_ATSLEGA)) setRaditSikdatnes(true);
    } catch {
      // Ignoret
    }
    const atvert = () => setRaditSikdatnes(true);
    window.addEventListener('physix-atvert-sikdatnes', atvert);
    return () => window.removeEventListener('physix-atvert-sikdatnes', atvert);
  }, [router]);

  const aizvertSikdatnes = (izvele: string) => {
    try {
      window.localStorage.setItem(SIKDATNU_ATSLEGA, izvele);
    } catch {
      // Ignoret
    }
    setRaditSikdatnes(false);
  };

  const navSaraksts = (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <Link href="/" onClick={() => setIzvelneAtverta(false)} className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Physix" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="text-base font-bold tracking-tight">Physix</div>
              <div className="text-[11px] text-muted-foreground">Interaktīvā fizika</div>
            </div>
          </Link>
          <Poga
            variants="ghost"
            izmers="icon"
            aria-label="Pārslēgt krāsu režīmu"
            onClick={() => mainitTemu(stavoklis.tema === 'dark' ? 'light' : 'dark')}
          >
            {stavoklis.tema === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Poga>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs">
          <span className="font-semibold text-foreground">
            {iegutLimeni(stavoklis.xp)}. līmenis · {stavoklis.xp} XP
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-amber-500">
            <Flame className="h-3.5 w-3.5" />
            {stavoklis.serija} d.
          </span>
        </div>

        <nav className="space-y-1">
          {NAV_SAITES.map(({ href, nosaukums, Ikona }) => {
            const aktiva = href === '/' ? cels === '/' : cels.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setIzvelneAtverta(false)}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  aktiva
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
                )}
              >
                <Ikona className="h-4 w-4 shrink-0" />
                <span className="truncate">{nosaukums}</span>
                {href === '/abonements' && statuss?.premium ? (
                  <Nozime variants="good" className="ml-auto px-1.5 py-0 text-[10px]">
                    PRO
                  </Nozime>
                ) : null}
              </Link>
            );
          })}
          {statuss?.admins ? (
            <Link
              href="/administrators"
              onClick={() => setIzvelneAtverta(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                cels.startsWith('/administrators') || cels.startsWith('/admin')
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary/70 hover:text-foreground',
              )}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Administrators</span>
            </Link>
          ) : null}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border pt-3">
        <Link
          href="/konts"
          onClick={() => setIzvelneAtverta(false)}
          className="flex items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2 text-xs hover:bg-secondary/60"
        >
          <User className="h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-foreground">
              {lietotajs ? lietotajs.email : 'Pieteikties kontā'}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {statuss?.premium ? 'Physix Pro aktīvs' : lietotajs ? 'Bezmaksas konts' : 'Mākoņa sinhronizācija'}
            </div>
          </div>
        </Link>

        <div className="flex flex-col items-center gap-2 text-center text-[11px] text-muted-foreground">
          <img
            src="/assets/aistudio/JA_SMU_final-01_eb80ea6b.png"
            alt="Junior Achievement Latvia SMU"
            className="h-8 w-auto object-contain opacity-90"
          />
          <div className="flex flex-wrap justify-center gap-x-2 gap-y-1">
            <Link href="/noteikumi" onClick={() => setIzvelneAtverta(false)} className="hover:text-foreground">
              Noteikumi
            </Link>
            <span>·</span>
            <Link href="/privatums" onClick={() => setIzvelneAtverta(false)} className="hover:text-foreground">
              Privātums
            </Link>
            <span>·</span>
            <Link href="/sikdatnes" onClick={() => setIzvelneAtverta(false)} className="hover:text-foreground">
              Sīkdatnes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-card/90 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <Poga variants="outline" izmers="icon" aria-label="Atvērt izvēlni" onClick={() => setIzvelneAtverta(true)}>
            <Menu className="h-5 w-5" />
          </Poga>
          <Link href="/" className="flex items-center gap-2 font-bold">
            <img src="/logo.svg" alt="Physix" className="h-7 w-7 rounded-md" />
            <span>Physix</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Nozime variants="default">{stavoklis.xp} XP</Nozime>
          <Poga
            variants="ghost"
            izmers="icon"
            aria-label="Krāsu režīms"
            onClick={() => mainitTemu(stavoklis.tema === 'dark' ? 'light' : 'dark')}
          >
            {stavoklis.tema === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Poga>
        </div>
      </header>

      <SanuPanelis open={izvelneAtverta} onOpenChange={setIzvelneAtverta}>
        <SanuPanelaSaturs puse="left" className="overflow-y-auto">
          {navSaraksts}
        </SanuPanelaSaturs>
      </SanuPanelis>

      <div className="flex">
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-68 lg:flex-col lg:border-r lg:border-border lg:bg-card/95 lg:p-4 lg:overflow-y-auto">
          {navSaraksts}
        </aside>

        <main
          className={cn(
            'min-h-screen flex-1 px-4 py-6 sm:px-6 lg:ml-68 lg:px-10 lg:py-8',
            stavoklis.platsLasijums ? 'max-w-7xl' : 'max-w-6xl',
          )}
        >
          {children}
        </main>
      </div>

      {pazinojumi.length > 0 ? (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {pazinojumi.map((p) => (
            <div
              key={p.id}
              className={cn(
                'rounded-xl border px-4 py-2.5 text-sm font-medium shadow-lg backdrop-blur-md',
                p.tips === 'good'
                  ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
                  : p.tips === 'bad'
                    ? 'border-destructive/40 bg-red-950/90 text-red-100'
                    : 'border-border bg-card/95 text-card-foreground',
              )}
            >
              {p.teksts}
            </div>
          ))}
        </div>
      ) : null}

      {raditSikdatnes ? (
        <div
          role="region"
          aria-label="Sīkdatņu un vietējās krātuves paziņojums"
          className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-4xl flex-col gap-3 rounded-2xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:justify-between lg:left-72"
        >
          <p className="text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Sīkdatnes un vietējā krātuve:</strong> Physix izmanto tikai
            nepieciešamo pārlūka krātuvi progresa, iestatījumu un konta sesijas saglabāšanai — bez reklāmu vai
            izsekošanas sīkdatnēm.{' '}
            <Link href="/sikdatnes" className="text-primary underline">
              Uzzināt vairāk
            </Link>{' '}
            ·{' '}
            <Link href="/privatums" className="text-primary underline">
              Privātums
            </Link>{' '}
            ·{' '}
            <Link href="/noteikumi" className="text-primary underline">
              Noteikumi
            </Link>
          </p>
          <div className="flex shrink-0 gap-2">
            <Poga variants="outline" izmers="sm" onClick={() => aizvertSikdatnes('essential')}>
              Tikai nepieciešamās
            </Poga>
            <Poga izmers="sm" onClick={() => aizvertSikdatnes('accepted')}>
              Sapratu
            </Poga>
          </div>
        </div>
      ) : null}
    </div>
  );
}
