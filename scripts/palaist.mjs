import { spawn } from 'node:child_process';
import path from 'node:path';

const rezims = process.argv[2] === 'start' ? 'start' : 'dev';
const apiPorts = process.env.API_PORT || '3001';
const timeklaPorts = process.env.PORT || '3000';
const sakne = process.cwd();

const tsxBinarais = path.resolve(sakne, 'node_modules/.bin/tsx');
const nextBinarais = path.resolve(sakne, 'node_modules/.bin/next');

const berni = [];
let apstadinas = false;

function palaistProcesu(nosaukums, komanda, argumenti, darbaMape, papildEnv = {}) {
  const proc = spawn(komanda, argumenti, {
    cwd: darbaMape,
    stdio: 'inherit',
    env: { ...process.env, ...papildEnv },
  });
  berni.push(proc);
  proc.on('exit', (kods) => {
    if (apstadinas) return;
    apstadinas = true;
    for (const c of berni) {
      if (c !== proc && !c.killed) c.kill('SIGTERM');
    }
    process.exit(kods ?? 0);
  });
  proc.on('error', (kluda) => {
    console.error(`[${nosaukums}]`, kluda);
    if (!apstadinas) {
      apstadinas = true;
      for (const c of berni) {
        if (c !== proc && !c.killed) c.kill('SIGTERM');
      }
      process.exit(1);
    }
  });
  return proc;
}

function apturetVisus() {
  if (apstadinas) return;
  apstadinas = true;
  for (const c of berni) {
    if (!c.killed) c.kill('SIGTERM');
  }
  process.exit(0);
}

process.on('SIGINT', apturetVisus);
process.on('SIGTERM', apturetVisus);

function gaiditApiGatavibu(adrese, maksMs = 20000) {
  const sakums = Date.now();
  return new Promise((resolve) => {
    const parbaudit = async () => {
      if (apstadinas) return resolve(false);
      try {
        const atb = await fetch(adrese);
        if (atb.ok) return resolve(true);
      } catch {
        // API vel startejas
      }
      if (Date.now() - sakums >= maksMs) return resolve(false);
      setTimeout(parbaudit, 150);
    };
    void parbaudit();
  });
}

async function saktSistema() {
  const apiKomanda = rezims === 'dev' ? tsxBinarais : process.execPath;
  const apiArgs =
    rezims === 'dev'
      ? ['--tsconfig', 'apps/api/tsconfig.json', 'apps/api/src/main.ts']
      : ['apps/api/dist/main.js'];

  palaistProcesu('api', apiKomanda, apiArgs, sakne, { API_PORT: apiPorts });
  await gaiditApiGatavibu(`http://127.0.0.1:${apiPorts}/api/nodarbibas/temas`);
  if (apstadinas) return;

  const webArgs =
    rezims === 'dev'
      ? ['dev', '-H', '0.0.0.0', '-p', timeklaPorts]
      : ['start', '-H', '0.0.0.0', '-p', timeklaPorts];

  palaistProcesu('web', nextBinarais, webArgs, path.resolve(sakne, 'apps/web'), {
    API_PORT: apiPorts,
  });
}

void saktSistema();
