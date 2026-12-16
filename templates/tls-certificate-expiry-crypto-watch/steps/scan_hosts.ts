const tls: any = await import('node:tls');
const dns = await import('node:dns');

const { hosts } = input_data as { hosts: string[] | string };

const list = (Array.isArray(hosts) ? hosts : String(hosts || '').split(/[\s,]+/))
  .map((h) => String(h).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
  .filter(Boolean);

const TIMEOUT_MS = 8000;

const isPrivate = (ip: string): boolean => {
  const v4 = ip.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4 && (!ip.includes(':') || ip.toLowerCase().startsWith('::ffff:'))) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0)
    );
  }
  const l = ip.toLowerCase();
  return (
    l === '::1' ||
    l === '::' ||
    l.startsWith('fc') ||
    l.startsWith('fd') ||
    l.startsWith('fe8') ||
    l.startsWith('fe9') ||
    l.startsWith('fea') ||
    l.startsWith('feb')
  );
};

type Scan = {
  host: string;
  ok: boolean;
  status: 'ok' | 'no_dns' | 'blocked' | 'failed';
  protocol: string | null;
  authorized: boolean | null;
  valid_from: string | null;
  valid_to: string | null;
  days_remaining: number | null;
  subject_cn: string | null;
  issuer: string | null;
  fingerprint256: string | null;
  public_key_type: string | null;
  detail: string;
};

const probeHost = async (host: string): Promise<Scan> => {
  const base: Scan = {
    host,
    ok: false,
    status: 'failed',
    protocol: null,
    authorized: null,
    valid_from: null,
    valid_to: null,
    days_remaining: null,
    subject_cn: null,
    issuer: null,
    fingerprint256: null,
    public_key_type: null,
    detail: '',
  };

  let addrs: { address: string }[] = [];
  try {
    addrs = await dns.promises.lookup(host, { all: true });
  } catch {
    return { ...base, status: 'no_dns', detail: 'No DNS record found' };
  }
  if (addrs.length === 0) return { ...base, status: 'no_dns', detail: 'No DNS record found' };
  if (addrs.some((a) => isPrivate(a.address))) {
    return { ...base, status: 'blocked', detail: 'Resolves to a private address, so it was not probed' };
  }

  const ip = (addrs.find((a) => !a.address.includes(':')) ?? addrs[0]!).address;

  return await new Promise((resolve) => {
    let done = false;
    const finish = (scan: Scan, socket?: any) => {
      if (done) return;
      done = true;
      socket?.destroy();
      resolve(scan);
    };

    try {
      const socket = tls.connect(
        {
          host: ip,
          port: 443,
          servername: host,
          rejectUnauthorized: false,
          minVersion: 'TLSv1.2',
        },
        () => {
          const cert = socket.getPeerCertificate(true);
          const validTo = cert?.valid_to ? new Date(cert.valid_to) : null;
          const validFrom = cert?.valid_from ? new Date(cert.valid_from) : null;
          const daysRemaining =
            validTo && !Number.isNaN(validTo.getTime())
              ? Math.floor((validTo.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
              : null;

          const subject = cert?.subject || {};
          const issuer = cert?.issuer || {};
          const keyType =
            cert?.pubkey?.type ||
            cert?.asn1Curve ||
            cert?.nistCurve ||
            (cert?.bits ? `RSA-${cert.bits}` : null);

          finish(
            {
              host,
              ok: true,
              status: 'ok',
              protocol: socket.getProtocol?.() || null,
              authorized: Boolean(socket.authorized),
              valid_from: validFrom && !Number.isNaN(validFrom.getTime()) ? validFrom.toISOString() : null,
              valid_to: validTo && !Number.isNaN(validTo.getTime()) ? validTo.toISOString() : null,
              days_remaining: daysRemaining,
              subject_cn: subject.CN || subject.commonName || null,
              issuer: issuer.O || issuer.CN || null,
              fingerprint256: cert?.fingerprint256 || null,
              public_key_type: keyType ? String(keyType) : null,
              detail: daysRemaining == null ? 'Certificate dates unavailable' : `Expires in ${daysRemaining} days`,
            },
            socket,
          );
        },
      );

      socket.on('error', (e: any) =>
        finish({ ...base, status: 'failed', detail: e?.code || e?.message || 'TLS error' }, socket),
      );
      socket.setTimeout(TIMEOUT_MS, () => finish({ ...base, status: 'failed', detail: 'ETIMEDOUT' }, socket));
    } catch (e) {
      finish({ ...base, status: 'failed', detail: (e as Error).message });
    }
  });
};

const scans: Scan[] = [];
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(6, list.length || 1) }, async () => {
    while (next < list.length) {
      const host = list[next++]!;
      scans.push(await probeHost(host));
    }
  }),
);

scans.sort((a, b) => list.indexOf(a.host) - list.indexOf(b.host));

const result = { scans };
