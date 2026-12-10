// Opens real TLS 1.3 handshakes to each host, offering only the group we want to test, and records what happened.
const tls: any = await import('node:tls');
const dns = await import('node:dns');

const { entities } = input_data as { entities: { id: string; hosts: string[] }[] };

const HYBRID = 'X25519MLKEM768';
const CLASSICAL = 'X25519:secp256r1:secp384r1';
const TIMEOUT_MS = 8000;

const isPrivate = (ip: string): boolean => {
  const v4 = ip.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4 && (!ip.includes(':') || ip.toLowerCase().startsWith('::ffff:'))) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0);
  }
  const l = ip.toLowerCase();
  return l === '::1' || l === '::' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe8') || l.startsWith('fe9') || l.startsWith('fea') || l.startsWith('feb');
};

type Shake = { ok: boolean; err?: string };
const handshake = (ip: string, host: string, groups: string | undefined, version: 'TLSv1.3' | 'TLSv1.2'): Promise<Shake> =>
  new Promise(resolve => {
    let done = false;
    const finish = (r: Shake, s?: any) => {
      if (done) return;
      done = true;
      s?.destroy();
      resolve(r);
    };
    try {
      const s = tls.connect(
        { host: ip, port: 443, servername: host, minVersion: version, maxVersion: version, ...(groups ? { ecdhCurve: groups } : {}), rejectUnauthorized: false },
        () => finish({ ok: s.getProtocol() === version }, s),
      );
      s.on('error', (e: any) => finish({ ok: false, err: e?.code || e?.message }, s));
      s.setTimeout(TIMEOUT_MS, () => finish({ ok: false, err: 'ETIMEDOUT' }, s));
    } catch (e) {
      finish({ ok: false, err: (e as Error).message });
    }
  });

const transient = (err?: string) => !!err && /^(ETIMEDOUT|ECONNRESET|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH|EAI_AGAIN)$/.test(err);

const detectProvider = async (host: string): Promise<string> => {
  try {
    const res = await fetch(`https://${host}/`, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(6000) });
    const h = (n: string) => (res.headers.get(n) ?? '').toLowerCase();
    if (h('cf-ray') || h('server').includes('cloudflare')) return 'cloudflare';
    if (h('x-amz-cf-id') || h('via').includes('cloudfront')) return 'cloudfront';
    if (h('server').startsWith('awselb')) return 'aws-alb';
    if (h('x-vercel-id') || h('server') === 'vercel') return 'vercel';
    if (h('x-azure-ref')) return 'azure-front-door';
    if (h('server').includes('akamai')) return 'akamai';
    if (h('x-served-by') && h('via').includes('varnish')) return 'fastly';
    return 'unknown';
  } catch {
    return 'unknown';
  }
};

type HostResult = {
  host: string;
  status: 'hybrid' | 'classical' | 'tls12_only' | 'no_dns' | 'blocked' | 'no_https';
  tls13: boolean | null;
  group: string | null;
  provider: string;
  detail: string;
};

const probeHost = async (host: string): Promise<HostResult> => {
  const base = { host, tls13: null as boolean | null, group: null as string | null, provider: 'unknown' };
  let addrs: { address: string }[] = [];
  try {
    addrs = await dns.promises.lookup(host, { all: true });
  } catch (e) {
    return { ...base, status: 'no_dns', detail: 'No DNS record found' };
  }
  if (addrs.length === 0) return { ...base, status: 'no_dns', detail: 'No DNS record found' };
  if (addrs.some(a => isPrivate(a.address))) return { ...base, status: 'blocked', detail: 'Resolves to a private address, so it was not probed' };
  const ip = (addrs.find(a => !a.address.includes(':')) ?? addrs[0]!).address;

  let hybrid = await handshake(ip, host, HYBRID, 'TLSv1.3');
  if (!hybrid.ok && transient(hybrid.err)) hybrid = await handshake(ip, host, HYBRID, 'TLSv1.3');
  const provider = await detectProvider(host);
  if (hybrid.ok) return { ...base, provider, status: 'hybrid', tls13: true, group: HYBRID, detail: 'Negotiated X25519MLKEM768 on TLS 1.3' };

  const classical = await handshake(ip, host, CLASSICAL, 'TLSv1.3');
  if (classical.ok) return { ...base, provider, status: 'classical', tls13: true, group: 'classical (no ML-KEM)', detail: 'TLS 1.3 works, but the host did not accept X25519MLKEM768' };

  const t12 = await handshake(ip, host, undefined, 'TLSv1.2');
  if (t12.ok) return { ...base, provider, status: 'tls12_only', tls13: false, group: null, detail: 'Only TLS 1.2 or older completed' };
  return { ...base, provider, status: 'no_https', detail: 'No HTTPS handshake completed on port 443' };
};

const queue = entities.flatMap(e => e.hosts.map(h => ({ id: e.id, host: h })));
const out: Record<string, HostResult[]> = Object.fromEntries(entities.map(e => [e.id, []]));
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(6, queue.length) }, async () => {
    while (next < queue.length) {
      const item = queue[next++]!;
      out[item.id]!.push(await probeHost(item.host));
    }
  }),
);
for (const id of Object.keys(out)) {
  const order = entities.find(e => e.id === id)!.hosts;
  out[id]!.sort((a, b) => order.indexOf(a.host) - order.indexOf(b.host));
}

const result = { hosts: out };
