import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import type { PieprasijumsArLietotaju } from './drosiba.tipi.js';
import { SupabaseServiss } from './supabase.service.js';

@Injectable()
export class NeobligatsLietotajsSargs implements CanActivate {
  constructor(@Inject(SupabaseServiss) private readonly supabase: SupabaseServiss) {}

  async canActivate(konteksts: ExecutionContext): Promise<boolean> {
    const pieprasijums = konteksts.switchToHttp().getRequest<PieprasijumsArLietotaju>();
    const galvene = pieprasijums.headers.authorization;
    if (galvene && galvene.startsWith('Bearer ')) {
      const pilnvara = galvene.slice(7).trim();
      const lietotajs = await this.supabase.parbauditPilnvaru(pilnvara);
      if (lietotajs) pieprasijums.lietotajs = lietotajs;
    }
    return true;
  }
}
