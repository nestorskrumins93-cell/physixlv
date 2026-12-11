import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { ForbiddenException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { GalvenaModulis } from '../src/galvena.module.js';
import { NodarbibasServiss } from '../src/nodarbibas/nodarbibas.service.js';
import { ParbaudijumiServiss } from '../src/parbaudijumi/parbaudijumi.service.js';
import { SaktTestuDto } from '../src/parbaudijumi/dto/sakt-testu.dto.js';

test('NodarbibasServiss server-side bloke maksas solus un simulacijas bez premium', () => {
  const serviss = new NodarbibasServiss();
  const siltumsBez = serviss.iegutTemu('siltums', false);
  assert.equal(siltumsBez.soli[0].blokets, false);
  assert.equal(siltumsBez.soli[1].blokets, true);
  assert.equal(siltumsBez.soli[1].saturs, undefined);

  const siltumsPro = serviss.iegutTemu('siltums', true);
  assert.equal(siltumsPro.soli[1].blokets, false);
  assert.ok(siltumsPro.soli[1].saturs);

  assert.throws(() => serviss.iegutSoli('siltums', 1, false), ForbiddenException);
  assert.throws(() => serviss.iegutSimulaciju('gaze', false), ForbiddenException);
  assert.equal(serviss.iegutSimulaciju('gaze', true).id, 'gaze');
  assert.equal(serviss.iegutSimulaciju('mainstrava', false).id, 'circuit');
});

test('ParbaudijumiServiss server-side bloke videjus un grutus testus bez premium', () => {
  const serviss = new ParbaudijumiServiss();
  assert.throws(() => serviss.saktTestu('videja', false), ForbiddenException);
  assert.throws(() => serviss.saktTestu('gruta', false), ForbiddenException);

  const viegls = serviss.saktTestu('viegla', false);
  assert.equal(viegls.jautajumi.length, 8);
  assert.ok(viegls.sesijasId);

  const proVidejs = serviss.saktTestu('videja', true);
  assert.equal(proVidejs.jautajumi.length, 5);
});

test('ParbaudijumiServiss noverte dienas uzdevumu un testu uz servera', () => {
  const serviss = new ParbaudijumiServiss();
  const diena = serviss.iegutDienasUzdevumu('2026-12-11');
  assert.ok(diena.jautajums);
  const nepareizi = serviss.parbauditDienasUzdevumu('2026-12-11', 'navskaitlis');
  assert.equal(nepareizi.pareizi, false);
});

test('ValidationPipe noraida nederigu SaktTestuDto', async () => {
  const modulis = await Test.createTestingModule({ imports: [GalvenaModulis] }).compile();
  assert.ok(modulis);
  const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
  await assert.rejects(() => pipe.transform({ grutiba: 'nezinama' }, { type: 'body', metatype: SaktTestuDto }));
  await modulis.close();
});

test('MaksajumiServiss novirza uz JA Latvia kataloga lapu', async () => {
  const modulis = await Test.createTestingModule({ imports: [GalvenaModulis] }).compile();
  const { MaksajumiServiss } = await import('../src/maksajumi/maksajumi.service.js');
  const maksajumi = modulis.get(MaksajumiServiss);
  const plani = maksajumi.iegutPlanus();
  assert.equal(plani.katalogaAdrese, 'https://jalatvia.lv/katalogs/physix');
  const checkout = maksajumi.izveidotCheckout(
    { id: '1', epasts: 'skolens@epasts.lv', premium: false, premiumLidz: null, admins: false },
    'gada',
  );
  assert.equal(checkout.adrese, 'https://jalatvia.lv/katalogs/physix');
  await modulis.close();
});

test('NestFactory inicialize GalvenaModulis bez atkaribu kludam', async () => {
  const lietotne = await NestFactory.create(GalvenaModulis, { logger: false });
  lietotne.setGlobalPrefix('api');
  lietotne.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await lietotne.init();
  assert.ok(lietotne.getHttpServer());
  await lietotne.close();
});
