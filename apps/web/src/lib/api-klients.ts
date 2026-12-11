import { iegutPilnvaru } from './supabase-klients';

export interface ApiAtbilde<T> {
  ok: boolean;
  statuss: number;
  dati: T | null;
  kluda: string | null;
}

interface KludasKermenis {
  message?: string | string[];
  error?: string;
}

function izvilktKludu(kermenis: unknown, statuss: number): string {
  if (kermenis && typeof kermenis === 'object') {
    const k = kermenis as KludasKermenis;
    if (Array.isArray(k.message) && k.message.length) return String(k.message[0]);
    if (typeof k.message === 'string' && k.message) return k.message;
    if (typeof k.error === 'string' && k.error) return k.error;
  }
  return `Pieprasījuma kļūda (${statuss}).`;
}

async function nosutitPieprasijumu<T>(
  adrese: string,
  opcijas: { metode?: string; kermenis?: unknown; pilnvara?: string | null },
): Promise<ApiAtbilde<T>> {
  const galvenes: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opcijas.pilnvara) galvenes.Authorization = `Bearer ${opcijas.pilnvara}`;

  const atbilde = await fetch(adrese, {
    method: opcijas.metode || 'GET',
    headers: galvenes,
    body: opcijas.kermenis !== undefined ? JSON.stringify(opcijas.kermenis) : undefined,
    cache: 'no-store',
  });

  const saturs = (await atbilde.json().catch(() => null)) as T | null;
  if (!atbilde.ok) {
    return {
      ok: false,
      statuss: atbilde.status,
      dati: null,
      kluda: izvilktKludu(saturs, atbilde.status),
    };
  }
  return { ok: true, statuss: atbilde.status, dati: saturs, kluda: null };
}

function gaidit(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function iegutPilnvaruDrosi(piespiest = false): Promise<string | null> {
  try {
    return await Promise.race([
      iegutPilnvaru(piespiest),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
    ]);
  } catch {
    return null;
  }
}

export async function apiPieprasijums<T>(
  adrese: string,
  opcijas: { metode?: string; kermenis?: unknown } = {},
): Promise<ApiAtbilde<T>> {
  const metode = (opcijas.metode || 'GET').toUpperCase();
  const atkartojumi = metode === 'GET' ? [350, 800, 1500] : [];

  for (let meginajums = 0; meginajums <= atkartojumi.length; meginajums++) {
    try {
      const pilnvara = await iegutPilnvaruDrosi(false);
      const pirmais = await nosutitPieprasijumu<T>(adrese, { ...opcijas, pilnvara });
      if (pirmais.statuss === 401 && pilnvara) {
        const atjaunota = await iegutPilnvaruDrosi(true);
        if (atjaunota) return await nosutitPieprasijumu<T>(adrese, { ...opcijas, pilnvara: atjaunota });
      }
      if (pirmais.ok || pirmais.statuss < 500 || meginajums === atkartojumi.length) {
        return pirmais;
      }
    } catch {
      if (meginajums === atkartojumi.length) {
        return { ok: false, statuss: 503, dati: null, kluda: 'Serveris pašlaik nav sasniedzams.' };
      }
    }
    await gaidit(atkartojumi[meginajums]);
  }

  return { ok: false, statuss: 503, dati: null, kluda: 'Serveris pašlaik nav sasniedzams.' };
}
