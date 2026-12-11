import type { Request } from 'express';

export interface AutentificetsLietotajs {
  id: string;
  epasts: string;
  premium: boolean;
  premiumLidz: string | null;
  admins: boolean;
}

export interface PieprasijumsArLietotaju extends Request {
  lietotajs?: AutentificetsLietotajs;
}

export interface ProfilaRinda {
  id: string;
  premium: boolean;
  premium_lidz?: string | null;
}

export interface ProgresaRinda {
  lietotajs_id: string;
  dati: Record<string, unknown>;
  atjaunots?: string;
}

export interface AdminLietotajaRinda {
  id: string;
  epasts: string;
  izveidots: string | null;
  premium: boolean;
  derigsLidz: string | null;
  avots: string | null;
}
