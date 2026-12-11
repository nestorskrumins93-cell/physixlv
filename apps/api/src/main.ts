import 'reflect-metadata';
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { GalvenaModulis } from './galvena.module.js';

async function palaistApi(): Promise<void> {
  const lietotne = await NestFactory.create(GalvenaModulis);
  lietotne.setGlobalPrefix('api');
  lietotne.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  const ports = Number(process.env.API_PORT) || 3001;
  await lietotne.listen(ports, '127.0.0.1');
  console.log(`Physix API darbojas: http://127.0.0.1:${ports}`);
}

void palaistApi();
