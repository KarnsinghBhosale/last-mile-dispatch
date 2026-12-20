import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';

async function readPassword() {
  if (!process.stdin.isTTY) throw new Error('Use an interactive terminal.');
  const silent = new Writable({ write(chunk, encoding, done) { done(); } });
  const prompt = createInterface({ input: process.stdin, output: silent, terminal: true });
  process.stdout.write('New Atlas database password (hidden): ');
  try {
    return await prompt.question('', { signal: AbortSignal.timeout(120000) });
  } finally {
    prompt.close();
    process.stdout.write('\n');
  }
}

async function setup() {
  if (existsSync('.env')) {
    console.error('Existing backend/.env preserved. Rename it to .env.backup before running setup again.');
    process.exitCode = 1;
    return;
  }
  const input = createInterface({input:process.stdin,output:process.stdout});
  const host = (await input.question('Atlas hostname (e.g. cluster0.example.mongodb.net): ')).trim();
  const username = (await input.question('Database username: ')).trim();
  input.close();
  if (!username || !/^[a-z0-9.-]+\.mongodb\.net$/i.test(host)) throw new Error('Invalid connection details');
  const password = await readPassword();
  if (!password) throw new Error('Empty password');
  const encoded = encodeURIComponent(password).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16));
  const uri = `mongodb+srv://${encodeURIComponent(username)}:${encoded}@${host}/lastmile_demo?retryWrites=true&w=majority`;
  const client = new PrismaClient({ datasources: { db: { url: uri } } });
  try {
    console.log('Checking the Atlas connection...');
    await client.$runCommandRaw({ ping: 1 });
  } finally {
    await client.$disconnect();
  }
  const secret = randomBytes(32).toString('hex');
  await writeFile('.env', `DATABASE_URL="${uri}"\nJWT_SECRET="${secret}"\nPORT=4000\n`, {
    flag: 'wx', mode: 0o600,
  });
  console.log('Connected. Saved backend/.env. Next run npm run db:push, npm run seed and npm run dev.');
}

setup().catch(() => {
  console.error('Setup failed. Check your terminal, database password, Atlas IP access list, DNS and folder permissions.');
  process.exitCode = 1;
});
