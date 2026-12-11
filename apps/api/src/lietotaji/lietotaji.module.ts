import { Module } from '@nestjs/common';
import { LietotajiKontrolieris } from './lietotaji.controller.js';
import { LietotajiServiss } from './lietotaji.service.js';

@Module({
  controllers: [LietotajiKontrolieris],
  providers: [LietotajiServiss],
  exports: [LietotajiServiss],
})
export class LietotajiModulis {}
