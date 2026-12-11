import { Global, Module } from '@nestjs/common';
import { AdministratorsSargs } from './administrators.guard.js';
import { LietotajsSargs } from './lietotajs.guard.js';
import { NeobligatsLietotajsSargs } from './neobligats-lietotajs.guard.js';
import { SupabaseServiss } from './supabase.service.js';

@Global()
@Module({
  providers: [SupabaseServiss, LietotajsSargs, NeobligatsLietotajsSargs, AdministratorsSargs],
  exports: [SupabaseServiss, LietotajsSargs, NeobligatsLietotajsSargs, AdministratorsSargs],
})
export class DrosibasModulis {}
