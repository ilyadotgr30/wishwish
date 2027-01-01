import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';

mkdirSync('secrets', { recursive: true, mode: 0o700 });
if (!existsSync('secrets/garage.toml'))
  writeFileSync(
    'secrets/garage.toml',
    `
metadata_dir = "/var/lib/garage/meta"
data_dir = "/var/lib/garage/data"
db_engine = "sqlite"
replication_factor = 1
rpc_bind_addr = "0.0.0.0:3901"
rpc_public_addr = "127.0.0.1:3901"
rpc_secret = "${randomBytes(32).toString('hex')}"
[s3_api]
s3_region = "garage"
api_bind_addr = "0.0.0.0:3900"
`,
    { mode: 0o600 },
  );
const docker = (...args) =>
  execFileSync('docker', ['compose', ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
const garage = (...args) => docker('exec', '-T', 'storage', '/garage', ...args);
docker('up', '-d', 'storage');
let status;
for (let i = 0; i < 20; i++) {
  await delay(500);
  try {
    status = garage('status');
    if (status) break;
  } catch {}
}
if (!status) throw new Error('Garage not ready');
if (status.includes('NO ROLE ASSIGNED')) {
  const id = garage('node', 'id', '-q').trim().split('@')[0];
  garage('layout', 'assign', '-z', 'local', '-c', '10G', id);
  garage('layout', 'apply', '--version', '1');
}
const bucket = 'wishwish-photos';
if (!garage('bucket', 'list').includes(bucket)) garage('bucket', 'create', bucket);
const keyName = 'wishwish-backend';
if (!garage('key', 'list').includes(keyName)) garage('key', 'create', keyName);
garage('bucket', 'allow', '--read', '--write', bucket, '--key', keyName);
const info = garage('key', 'info', '--show-secret', keyName);
const access = info.match(/Key ID:\s*(GK\w+)/i)?.[1];
const secret = info.match(/Secret key:\s*(\w{64})/i)?.[1];
if (!access || !secret) throw new Error('Unexpected Garage key format');
if (!process.env.S3_ACCESS_KEY)
  appendFileSync(
    '.env',
    `\nS3_ENDPOINT=http://127.0.0.1:53900
S3_REGION=garage
S3_BUCKET=${bucket}
S3_ACCESS_KEY=${access}
S3_SECRET_KEY=${secret}
`,
  );
else if (process.env.S3_ACCESS_KEY !== access) throw new Error('Existing S3 configuration differs');
console.log('Private local S3 ready');
