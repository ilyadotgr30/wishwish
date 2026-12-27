import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import type { Bot } from 'grammy';

export function tunnelAddress(line: string) {
  const match = line.match(/https:\/\/[a-z0-9-]+(?:\.app)?\.lhr\.life(?=\s|\/|$)/i);
  return match && `${new URL(match[0]).origin}/`;
}

// Development only. localhost.run may issue a new hostname on the same SSH connection.
export function startTunnel(port: number, bot: Bot, setUrl: (url?: string) => void) {
  let stopped = false;
  let candidate: string | undefined;
  let retry: NodeJS.Timeout | undefined;
  let child: ReturnType<typeof spawn>;
  let menu = Promise.resolve();

  function refresh(url: string) {
    if (candidate === url || stopped) return;
    candidate = url;
    setUrl();
    clearTimeout(retry);
    async function publish() {
      if (candidate !== url || stopped) return;
      try {
        const response = await fetch(url, {
          redirect: 'error',
          signal: AbortSignal.timeout(25000),
        });
        const index = await readFile(
          resolve(__dirname, '../../../frontend/dist/index.html'),
          'utf8',
        );
        if (!response.ok || (await response.text()) !== index) throw new Error();
        if (candidate !== url || stopped) return;
        await bot.api.setChatMenuButton({
          menu_button: {
            type: 'web_app',
            text: 'Открыть wishwish',
            web_app: { url },
          },
        });
        if (candidate !== url || stopped) return;
        setUrl(url);
        console.log('Mini App:', url);
      } catch {
        if (candidate !== url || stopped) return;
        console.warn('Адрес Mini App пока не подтверждён. Повтор через 10 секунд.');
        retry = setTimeout(() => {
          menu = menu.then(publish);
        }, 10000);
      }
    }
    menu = menu.then(publish);
  }

  function connect() {
    if (stopped) return;
    const ssh = spawn(
      'ssh',
      [
        '-T',
        '-F',
        '/dev/null',
        '-o',
        'BatchMode=yes',
        '-o',
        'IdentityAgent=none',
        '-o',
        'IdentityFile=none',
        '-o',
        'StrictHostKeyChecking=accept-new',
        '-o',
        'UserKnownHostsFile=.wishwish-known-hosts',
        '-o',
        'ServerAliveInterval=30',
        '-o',
        'ServerAliveCountMax=3',
        '-o',
        'ExitOnForwardFailure=yes',
        '-o',
        'ConnectTimeout=15',
        '-R',
        `80:127.0.0.1:${port}`,
        'nokey@localhost.run',
      ],
      { env: { PATH: process.env.PATH, HOME: process.env.HOME } },
    );
    child = ssh;
    ssh.on('error', () => console.error('Ошибка запуска SSH'));
    for (const input of [ssh.stdout, ssh.stderr]) {
      createInterface({ input }).on('line', (line) => {
        const url = tunnelAddress(line);
        if (url) refresh(url);
      });
    }
    ssh.on('close', () => {
      candidate = undefined;
      setUrl();
      clearTimeout(retry);
      if (!stopped) retry = setTimeout(connect, 10000);
    });
  }
  connect();
  return () => {
    stopped = true;
    clearTimeout(retry);
    child.kill();
  };
}
