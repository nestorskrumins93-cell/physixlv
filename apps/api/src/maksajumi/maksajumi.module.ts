import { Module } from '@nestjs/common';
import { MaksajumiKontrolieris } from './maksajumi.controller.js';
import { MaksajumiServiss } from './maksajumi.service.js';

@Module({
  controllers: [MaksajumiKontrolieris],
  providers: [MaksajumiServiss],
  exports: [MaksajumiServiss],
})
export class MaksajumiModulis {}
