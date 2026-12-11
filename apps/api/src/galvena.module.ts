import { Module } from '@nestjs/common';
import { DrosibasModulis } from './drosiba/drosiba.module.js';
import { LietotajiModulis } from './lietotaji/lietotaji.module.js';
import { MaksajumiModulis } from './maksajumi/maksajumi.module.js';
import { NodarbibasModulis } from './nodarbibas/nodarbibas.module.js';
import { ParbaudijumiModulis } from './parbaudijumi/parbaudijumi.module.js';

@Module({
  imports: [DrosibasModulis, LietotajiModulis, NodarbibasModulis, ParbaudijumiModulis, MaksajumiModulis],
})
export class GalvenaModulis {}
