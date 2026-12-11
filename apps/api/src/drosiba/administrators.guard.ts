import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { PieprasijumsArLietotaju } from './drosiba.tipi.js';
import { SupabaseServiss } from './supabase.service.js';

@Injectable()
export class AdministratorsSargs implements CanActivate {
  constructor(@Inject(SupabaseServiss) private readonly supabase: SupabaseServiss) {}

  async canActivate(konteksts: ExecutionContext): Promise<boolean> {
    const pieprasijums = konteksts.switchToHttp().getRequest<PieprasijumsArLietotaju>();
    const slepens = pieprasijums.headers['x-admin-secret'];
    const slepenaVirkne = Array.isArray(slepens) ? slepens[0] : slepens;
    if (this.supabase.vaiAdminaNoslepumsDerigs(slepenaVirkne)) return true;

    const galvene = pieprasijums.headers.authorization;
    if (!galvene || !galvene.startsWith('Bearer ')) {
      throw new UnauthorizedException('Nepieciesama administratora autorizacija.');
    }
    const pilnvara = galvene.slice(7).trim();
    if (this.supabase.vaiAdminaNoslepumsDerigs(pilnvara)) return true;

    const lietotajs = await this.supabase.parbauditPilnvaru(pilnvara);
    if (!lietotajs) throw new UnauthorizedException('Nederiga sesija.');
    if (!lietotajs.admins) {
      throw new ForbiddenException('Piekluve liegta: nepieciesamas administratora tiesibas.');
    }
    pieprasijums.lietotajs = lietotajs;
    return true;
  }
}
