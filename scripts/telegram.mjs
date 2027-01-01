import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const port = process.env.PORT || '3000';
const url = process.env.MINI_APP_URL && new URL(process.env.MINI_APP_URL);
const useNgrok = url?.hostname.endsWith('.ngrok-free.app');
let tunnel;
let server;
let stopping = false;

function stop() {
  stopping = true;
  server?.kill();
  tunnel?.kill();
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);

async function activeTunnel() {
  const response = await fetch('http://127.0.0.1:4040/api/tunnels', {
    signal: AbortSignal.timeout(2000),
  }).catch((error) => {
    if (error.cause?.code !== 'ECONNREFUSED') throw error;
  });
  if (!response) return false;
  const { tunnels } = await response.json();
  if (!tunnels.length) return false;
  const match = tunnels.find((item) => new URL(item.public_url).origin === url.origin);
  const target = new Set([`http://localhost:${port}`, `http://127.0.0.1:${port}`]);
  if (!match || !target.has(new URL(match.config.addr).origin)) {
    throw new Error('Проверь MINI_APP_URL и порт активного туннеля ngrok.');
  }
  return true;
}

async function ensureTunnel() {
  if (await activeTunnel()) return;
  if (stopping) return;
  tunnel = spawn('ngrok', ['http', `127.0.0.1:${port}`, '--url', url.origin], {
    stdio: 'inherit',
    env: { PATH: process.env.PATH, HOME: process.env.HOME, USER: process.env.USER },
  });
  tunnel.on('error', () => {
    console.error('Не удалось запустить ngrok. Проверь установку и авторизацию.');
    process.exitCode = 1;
    stop();
  });
  tunnel.on('exit', () => {
    if (!stopping) {
      console.error('Туннель ngrok остановился.');
      process.exitCode = 1;
      stop();
    }
  });
  for (let attempt = 0; attempt < 40 && !stopping; attempt++) {
    await delay(500);
    if (await activeTunnel()) return;
  }
  if (!stopping) throw new Error('ngrok не подтвердил адрес за 20 секунд.');
}

try {
  if (useNgrok) await ensureTunnel();
  if (!stopping) {
    server = spawn(process.execPath, ['backend/dist/main.js'], {
      stdio: 'inherit',
      env: { ...process.env, WISH_DEV_TUNNEL: url ? '0' : '1' },
    });
    server.on('exit', (code) => {
      if (!stopping) process.exitCode = code ?? 1;
      stop();
    });
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
  stop();
}
