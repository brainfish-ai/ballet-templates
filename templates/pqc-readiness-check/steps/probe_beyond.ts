// Checks beyond the website, reported apart from the 100-point score:
// extra hosts you list (TLS on any port, or SSH on port 22), and mail for your own domains (MX, then STARTTLS on port 25).
// SSH is a banner and key exchange list read only: no login and no key exchange is completed.
const net: any = await import('node:net');
const tls: any = await import('node:tls');
const dns: any = await import('node:dns');

const { extraHosts, mailDomains } = input_data as {
  extraHosts: { host: string; port: number; kind: 'tls' | 'ssh' }[];
  mailDomains: string[];
};

const HYBRID = 'X25519MLKEM768';
const CLASSICAL = 'X25519:secp256r1:secp384r1';
const TIMEOUT_MS = 10000;
const UNREACHABLE = /^(ECONNREFUSED|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|ECONNRESET|EAI_AGAIN|timeout)$/;

const SOURCES: Record<string, { title: string; url: string }> = {
  rfc10024: { title: 'RFC 10024, hybrid key agreement for TLS 1.3 (X25519MLKEM768)', url: 'https://www.rfc-editor.org/info/rfc10024' },
  openssl: { title: 'OpenSSL 3.5 release notes', url: 'https://openssl.org/news/openssl-3.5-notes/' },
  openssh: { title: 'OpenSSH release notes (9.0 made sntrup761x25519-sha512 the default, 9.9 added mlkem768x25519-sha256, 10.0 made it the default)', url: 'https://www.openssh.com/releasenotes.html' },
  ir8547: { title: 'NIST IR 8547, Transition to Post-Quantum Cryptography Standards (final, Oct 2026)', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
};

const isPrivate = (ip: string): boolean => {
  const v4 = ip.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (v4 && (!ip.includes(':') || ip.toLowerCase().startsWith('::ffff:'))) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0);
  }
  const l = ip.toLowerCase();
  return l === '::1' || l === '::' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe8') || l.startsWith('fe9') || l.startsWith('fea') || l.startsWith('feb');
};

// Resolve first and connect to that address, so a name cannot point us at a private network.
const resolve = async (host: string): Promise<{ ip?: string; status?: string; detail?: string }> => {
  try {
    const addrs = await dns.promises.lookup(host, { all: true });
    if (!addrs.length) return { status: 'no_dns', detail: 'No DNS record found' };
    if (addrs.some((a: any) => isPrivate(a.address))) return { status: 'blocked', detail: 'Resolves to a private address, so it was not checked' };
    return { ip: (addrs.find((a: any) => !a.address.includes(':')) ?? addrs[0]).address };
  } catch {
    return { status: 'no_dns', detail: 'No DNS record found' };
  }
};

type Shake = { ok: boolean; err?: string; starttls?: boolean };

// A TLS handshake on a socket we already have (plain TLS, or after STARTTLS).
const tlsOn = (opts: any, version: string, groups?: string): Promise<Shake> =>
  new Promise(res => {
    let done = false;
    const finish = (r: Shake, s?: any) => { if (!done) { done = true; s?.destroy(); res(r); } };
    try {
      const s = tls.connect({ ...opts, minVersion: version, maxVersion: version, ...(groups ? { ecdhCurve: groups } : {}), rejectUnauthorized: false }, () => finish({ ok: s.getProtocol() === version }, s));
      s.on('error', (e: any) => finish({ ok: false, err: e?.code || e?.message }, s));
      s.setTimeout(TIMEOUT_MS, () => finish({ ok: false, err: 'timeout' }, s));
    } catch (e) {
      finish({ ok: false, err: (e as Error).message });
    }
  });

const tlsLadder = async (shake: (version: string, groups?: string) => Promise<Shake>) => {
  const hybrid = await shake('TLSv1.3', HYBRID);
  if (hybrid.ok) return { status: 'hybrid', tls13: true, detail: 'Negotiated X25519MLKEM768 on TLS 1.3' };
  if (hybrid.starttls === false) return { status: 'no_starttls', tls13: null, detail: 'The server does not offer STARTTLS' };
  if (hybrid.err && UNREACHABLE.test(hybrid.err) && hybrid.starttls === undefined) return { status: 'unreachable', tls13: null, detail: `Could not connect from the checker (${hybrid.err}), so it was not tested` };
  const classical = await shake('TLSv1.3', CLASSICAL);
  if (classical.ok) return { status: 'classical', tls13: true, detail: 'TLS 1.3 works, but the server did not accept X25519MLKEM768' };
  const t12 = await shake('TLSv1.2');
  if (t12.ok) return { status: 'tls12_only', tls13: false, detail: 'Only TLS 1.2 or older completed' };
  return { status: 'no_tls', tls13: null, detail: `No TLS handshake completed (${t12.err ?? classical.err ?? 'unknown error'})` };
};

// SMTP: greeting, EHLO, STARTTLS, then the TLS handshake. Nothing is sent as mail.
const smtpReply = (b: string) => b.match(/^(?:\d{3}-[^\n]*\n)*\d{3} [^\n]*\n/)?.[0] ?? null;
const smtpShake = (ip: string, host: string) => (version: string, groups?: string): Promise<Shake> =>
  new Promise(res => {
    let done = false, buf = '', stage = 0;
    const s = net.connect({ host: ip, port: 25 });
    const finish = (r: Shake) => { if (!done) { done = true; s.destroy(); res(r); } };
    s.setTimeout(TIMEOUT_MS, () => finish({ ok: false, err: 'timeout', starttls: stage >= 2 ? true : undefined }));
    s.on('error', (e: any) => finish({ ok: false, err: e?.code || e?.message, starttls: stage >= 2 ? true : undefined }));
    const onData = (d: Buffer) => {
      buf += d.toString('latin1');
      const reply = smtpReply(buf);
      if (!reply) return;
      buf = buf.slice(reply.length);
      if (stage === 0) {
        if (!reply.startsWith('220')) return finish({ ok: false, err: 'no greeting' });
        stage = 1;
        s.write('EHLO pqc-check.invalid\r\n');
      } else if (stage === 1) {
        if (!/^250[- ]STARTTLS/im.test(reply)) return finish({ ok: false, starttls: false });
        stage = 2;
        s.write('STARTTLS\r\n');
      } else if (stage === 2) {
        if (!reply.startsWith('220')) return finish({ ok: false, starttls: false });
        s.removeListener('data', onData);
        s.setTimeout(0);
        tlsOn({ socket: s, servername: host }, version, groups).then(r => finish({ ...r, starttls: true }));
      }
    };
    s.on('data', onData);
  });

// SSH: send our version line, read the server's version line and its KEXINIT packet, then close.
const sshKex = (ip: string): Promise<{ ok: boolean; banner?: string; kex?: string[]; err?: string }> =>
  new Promise(res => {
    let done = false, buf = Buffer.alloc(0), banner: string | null = null;
    const s = net.connect({ host: ip, port: 22 });
    const finish = (r: any) => { if (!done) { done = true; s.destroy(); res(r); } };
    s.setTimeout(TIMEOUT_MS, () => finish({ ok: false, err: 'timeout', banner }));
    s.on('error', (e: any) => finish({ ok: false, err: e?.code || e?.message }));
    s.on('connect', () => s.write('SSH-2.0-PQReadinessCheck_1.0\r\n'));
    s.on('data', (d: Buffer) => {
      buf = Buffer.concat([buf, d]);
      while (banner == null) {
        const i = buf.indexOf('\n');
        if (i < 0) return;
        const line = buf.subarray(0, i).toString('latin1').trim();
        buf = buf.subarray(i + 1);
        if (line.startsWith('SSH-')) banner = line.slice(0, 120);
      }
      if (buf.length < 6) return;
      const len = buf.readUInt32BE(0);
      if (len > 35000 || len < 22) return finish({ ok: false, err: 'unexpected reply', banner });
      if (buf.length < 4 + len) return;
      const payload = buf.subarray(5, 4 + len - buf[4]!);
      if (payload[0] !== 20) return finish({ ok: false, err: 'no key exchange list', banner });
      const n = payload.readUInt32BE(17);
      finish({ ok: true, banner, kex: payload.subarray(21, 21 + n).toString('latin1').split(',') });
    });
  });

type Finding = { id: string; area: 'host' | 'ssh' | 'mail'; target: string; severity: 'high' | 'medium' | 'low'; what: string; fix: string; sources: string[] };
const findings: Finding[] = [];

const checkExtra = async (x: { host: string; port: number; kind: string }) => {
  const target = `${x.host}:${x.port}`;
  const r = await resolve(x.host);
  if (!r.ip) return { host: x.host, port: x.port, kind: x.kind, status: r.status, detail: r.detail };
  if (x.kind === 'ssh') {
    const k = await sshKex(r.ip);
    if (!k.ok) return { host: x.host, port: x.port, kind: 'ssh', status: k.err && UNREACHABLE.test(k.err) ? 'unreachable' : 'error', banner: k.banner ?? null, detail: k.err && UNREACHABLE.test(k.err) ? `Could not connect from the checker (${k.err}), so it was not tested` : `Could not read the key exchange list (${k.err})` };
    const pq = k.kex!.filter(a => /^(mlkem768x25519-sha256|sntrup761x25519-sha512(@openssh\.com)?)$/.test(a));
    const mlkem = pq.some(a => a.startsWith('mlkem'));
    const status = mlkem ? 'mlkem' : pq.length ? 'sntrup' : 'classical';
    if (status === 'classical') findings.push({ id: `ssh_classical:${target}`, area: 'ssh', target, severity: 'high', what: `The SSH server on ${target} offers no post-quantum key exchange.`, fix: 'Upgrade to OpenSSH 9.9 or newer, which offers mlkem768x25519-sha256 (the default from OpenSSH 10.0), and keep it in KexAlgorithms if you set that list yourself.', sources: ['openssh'] });
    else if (status === 'sntrup') findings.push({ id: `ssh_sntrup:${target}`, area: 'ssh', target, severity: 'low', what: `The SSH server on ${target} offers sntrup761x25519, a post-quantum hybrid, but not the ML-KEM hybrid.`, fix: 'This already protects against harvest now, decrypt later. When you next upgrade, move to OpenSSH 9.9 or newer for mlkem768x25519-sha256, which uses the NIST standard ML-KEM.', sources: ['openssh'] });
    return { host: x.host, port: x.port, kind: 'ssh', status, banner: k.banner, pqKex: pq, detail: status === 'mlkem' ? 'Offers mlkem768x25519-sha256' : status === 'sntrup' ? 'Offers sntrup761x25519-sha512 only' : 'Offers classical key exchange only' };
  }
  const t = await tlsLadder((v, g) => tlsOn({ host: r.ip, port: x.port, servername: x.host }, v, g));
  if (t.status === 'classical' || t.status === 'tls12_only') findings.push({ id: `host_${t.status}:${target}`, area: 'host', target, severity: 'high', what: `${target} ${t.status === 'classical' ? 'uses TLS 1.3 but not the hybrid ML-KEM key exchange' : 'only completes TLS 1.2 or older'}.`, fix: 'Turn on TLS 1.3 and the X25519MLKEM768 group where this service ends TLS. OpenSSL 3.5 or newer offers it by default; for a load balancer or CDN, pick its post-quantum TLS policy.', sources: ['rfc10024', 'openssl'] });
  return { host: x.host, port: x.port, kind: 'tls', ...t };
};

const checkMail = async (domain: string) => {
  let mx: { exchange: string; priority: number }[] = [];
  try {
    mx = await dns.promises.resolveMx(domain);
  } catch {
    return { domain, status: 'no_mx', detail: 'No MX record, so the domain does not receive mail' };
  }
  if (!mx.length) return { domain, status: 'no_mx', detail: 'No MX record, so the domain does not receive mail' };
  const host = mx.sort((a, b) => a.priority - b.priority)[0]!.exchange.replace(/\.$/, '').toLowerCase();
  const r = await resolve(host);
  if (!r.ip) return { domain, host, status: r.status, detail: r.detail };
  const t = await tlsLadder(smtpShake(r.ip, host));
  const target = `${domain} (mail server ${host})`;
  if (t.status === 'classical' || t.status === 'tls12_only' || t.status === 'no_starttls') {
    findings.push({
      id: `mail_${t.status}:${domain}`, area: 'mail', target, severity: t.status === 'classical' ? 'medium' : 'high',
      what: t.status === 'no_starttls' ? `Mail to ${domain} is not encrypted in transit: its mail server does not offer STARTTLS.` : `Mail to ${domain} is encrypted, but ${t.status === 'classical' ? 'without the hybrid ML-KEM key exchange' : 'only with TLS 1.2 or older'}.`,
      fix: 'If a provider runs your mail, ask them when STARTTLS will support TLS 1.3 with X25519MLKEM768. If you run it, build the mail server against OpenSSL 3.5 or newer and allow TLS 1.3.',
      sources: ['rfc10024', 'openssl'],
    });
  }
  return { domain, host, ...t };
};

const extra = await Promise.all((extraHosts ?? []).map(checkExtra));
const mail = await Promise.all((mailDomains ?? []).map(checkMail));
if (mail.some((m: any) => m.status === 'unreachable')) {
  findings.push({ id: 'mail_unreachable', area: 'mail', target: 'port 25', severity: 'low', what: 'Port 25 could not be reached from the checker, so mail was not tested for one or more domains.', fix: 'Nothing to fix on your side. Re-run later, or test STARTTLS from a network that allows outbound port 25.', sources: [] });
}

const result = { extra, mail, findings, sources: SOURCES };
