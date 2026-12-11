import { Module } from '@nestjs/common';
import { NodarbibasKontrolieris } from './nodarbibas.controller.js';
import { NodarbibasServiss } from './nodarbibas.service.js';

@Module({
  controllers: [NodarbibasKontrolieris],
  providers: [NodarbibasServiss],
  exports: [NodarbibasServiss],
})
export class NodarbibasModulis {}
