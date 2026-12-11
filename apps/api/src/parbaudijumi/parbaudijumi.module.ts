import { Module } from '@nestjs/common';
import { ParbaudijumiKontrolieris } from './parbaudijumi.controller.js';
import { ParbaudijumiServiss } from './parbaudijumi.service.js';

@Module({
  controllers: [ParbaudijumiKontrolieris],
  providers: [ParbaudijumiServiss],
  exports: [ParbaudijumiServiss],
})
export class ParbaudijumiModulis {}
