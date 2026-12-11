import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

const SUPABASE_ADRESE =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://tmwfoaopkkftncurdlds.supabase.co';
const SUPABASE_PUBLISKA_ATSLEGA =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRtd2ZvYW9wa2tmdG5jdXJkbGRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzODcwMTUsImV4cCI6MjExMTk2MzAxNX0.8F1WXGq470mHw3nkyZhLVRhl0tKumh2Pe-pjdl0OpAA';

let klients: SupabaseClient | null = null;

export function iegutSupabaseKlientu(): SupabaseClient | null {
  if (typeof window === 'undefined') return null;
  if (!klients) {
    klients = createClient(SUPABASE_ADRESE, SUPABASE_PUBLISKA_ATSLEGA, {
      auth: { flowType: 'pkce' },
    });
  }
  return klients;
}

export async function iegutPilnvaru(piespiestAtjaunot = false): Promise<string | null> {
  const sb = iegutSupabaseKlientu();
  if (!sb) return null;
  try {
    if (piespiestAtjaunot) {
      const { data } = await sb.auth.refreshSession();
      if (data.session?.access_token) return data.session.access_token;
    }
    const { data } = await sb.auth.getSession();
    const sesija = data.session;
    if (!sesija) return null;
    const drizBeidzas = typeof sesija.expires_at === 'number' && sesija.expires_at * 1000 < Date.now() + 60_000;
    if (drizBeidzas) {
      const { data: atj } = await sb.auth.refreshSession();
      if (atj.session?.access_token) return atj.session.access_token;
    }
    return sesija.access_token || null;
  } catch {
    return null;
  }
}

export function atgriesanasAdrese(atjaunosana = false): string {
  const baze = typeof window !== 'undefined' ? window.location.origin : process.env.NEXT_PUBLIC_SITE_URL || 'https://physixlv.com';
  return atjaunosana ? `${baze}/konts?atjaunot=1` : `${baze}/konts`;
}

export async function pieteiktiesArParoli(epasts: string, parole: string): Promise<{ kluda: string | null }> {
  const sb = iegutSupabaseKlientu();
  if (!sb) return { kluda: 'Nav savienojuma ar konta servisu.' };
  const { error } = await sb.auth.signInWithPassword({ email: epasts, password: parole });
  return { kluda: error ? error.message : null };
}

export async function registretKontu(
  epasts: string,
  parole: string,
): Promise<{ kluda: string | null; sesijaAktiva: boolean }> {
  const sb = iegutSupabaseKlientu();
  if (!sb) return { kluda: 'Nav savienojuma ar konta servisu.', sesijaAktiva: false };
  const { data, error } = await sb.auth.signUp({
    email: epasts,
    password: parole,
    options: { emailRedirectTo: atgriesanasAdrese(false) },
  });
  return { kluda: error ? error.message : null, sesijaAktiva: Boolean(data.session) };
}

export async function nosutitParolesAtjaunosanu(epasts: string): Promise<{ kluda: string | null }> {
  const sb = iegutSupabaseKlientu();
  if (!sb) return { kluda: 'Nav savienojuma ar konta servisu.' };
  const { error } = await sb.auth.resetPasswordForEmail(epasts, { redirectTo: atgriesanasAdrese(true) });
  return { kluda: error ? error.message : null };
}

export async function atjaunotParoli(jaunaParole: string): Promise<{ kluda: string | null }> {
  const sb = iegutSupabaseKlientu();
  if (!sb) return { kluda: 'Nav savienojuma ar konta servisu.' };
  const { error } = await sb.auth.updateUser({ password: jaunaParole });
  return { kluda: error ? error.message : null };
}

export async function izrakstitiesNoKonta(): Promise<void> {
  const sb = iegutSupabaseKlientu();
  if (sb) await sb.auth.signOut();
}

export type SupabaseLietotajs = User;
