import { spawnSync } from 'node:child_process';

const PORT = 9224;
const ACCT = '7e9df11ec5905d8348710808056ff3de';
const TOKEN_NAME = 'dsh-wewelder-geo-17page-' + Date.now();
const READ = 'e247aedd66bd41cc9193af0213416666';
const WRITE = '8d28297797f24fb8a0c332fe0866ec89';

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find(t => t.type === 'page' && t.url.includes('dash.cloudflare.com'));
if (!page) throw new Error('no cloudflare dashboard tab');

const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id);
    pending.delete(m.id);
    m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++id;
  pending.set(n, { resolve, reject });
  ws.send(JSON.stringify({ id: n, method, params }));
});
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

async function evalJson(expr) {
  const out = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (out.exceptionDetails) throw new Error(JSON.stringify(out.exceptionDetails));
  return out.result.value;
}

const policy = {
  effect: 'allow',
  resources: { [`com.cloudflare.api.account.${ACCT}`]: '*' },
  permission_groups: [{ id: READ }, { id: WRITE }],
};
const createBody = { name: TOKEN_NAME, policies: [policy] };
const createExpr = `(async () => {
  const r = await fetch('/api/v4/accounts/${ACCT}/tokens', {
    method: 'POST', credentials: 'include',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: ${JSON.stringify(JSON.stringify(createBody))}
  });
  return { status: r.status, json: await r.json() };
})()`;
const created = await evalJson(createExpr);
if (created.status !== 200 || !created.json?.result?.value) {
  console.error('token create failed', created.status, JSON.stringify(created.json));
  process.exit(1);
}
const tokenId = created.json.result.id;
const tokenValue = created.json.result.value;
console.log(`token created: ${tokenId}`);

const deploy = spawnSync(process.env.ComSpec, [
  '/d', '/s', '/c',
  'npx --yes wrangler pages deploy . --project-name=wewelder-geo --branch=main --commit-dirty=true',
], {
  cwd: process.cwd(),
  env: { ...process.env, CLOUDFLARE_API_TOKEN: tokenValue },
  stdio: 'inherit',
});
console.log('wrangler exit:', deploy.status, 'error:', deploy.error?.message || 'none');

const delExpr = `(async () => {
  const r = await fetch('/api/v4/accounts/${ACCT}/tokens/${tokenId}', {
    method: 'DELETE', credentials: 'include', headers: { accept: 'application/json' }
  });
  return { status: r.status, json: await r.json() };
})()`;
const del = await evalJson(delExpr);
console.log('token revoke status:', del.status);
ws.close();
process.exit(deploy.status ?? 1);
