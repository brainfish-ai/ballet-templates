// Plain rules, no AI: score each domain, give a ready or not ready verdict and list every gap with its fix.
const { entities, hosts, classified, warnings } = input_data as {
  entities: { id: string; kind: 'own' | 'vendor'; name: string; domain: string }[];
  hosts: Record<string, { host: string; status: string; tls13: boolean | null; group: string | null; provider: string; detail: string }[]>;
  classified: Record<string, { quote: string; url: string; title: string; date: string | null; label: string }[]>;
  warnings: string[];
};

const SOURCES: Record<string, { title: string; url: string }> = {
  fips203: { title: 'NIST FIPS 203, ML-KEM standard (13 Aug 2024)', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
  ir8547: { title: 'NIST IR 8547, Transition to Post-Quantum Cryptography Standards (final, Oct 2026)', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
  rfc10024: { title: 'RFC 10024, hybrid key agreement for TLS 1.3 (X25519MLKEM768)', url: 'https://www.rfc-editor.org/info/rfc10024' },
  cloudflare: { title: 'Cloudflare docs: post-quantum cryptography', url: 'https://developers.cloudflare.com/ssl/post-quantum-cryptography/' },
  cloudfront: { title: 'AWS CloudFront: supported protocols and ciphers (viewer connections)', url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/secure-connections-supported-viewer-protocols-ciphers.html' },
  alb: { title: 'AWS Application Load Balancer security policies', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html' },
  openssl: { title: 'OpenSSL 3.5 release notes', url: 'https://openssl.org/news/openssl-3.5-notes/' },
  chrome: { title: 'Google Security Blog: a new path for Kyber on the web (Chrome 131)', url: 'https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html' },
};

type Gap = { id: string; severity: 'high' | 'medium' | 'low'; host: string | null; what: string; fix: string; sources: string[] };

const hybridFix = (provider: string): { fix: string; sources: string[] } => {
  switch (provider) {
    case 'cloudflare':
      return {
        fix: 'This host is served through Cloudflare, which says every website and API behind it supports hybrid post-quantum key agreement over TLS 1.3. Check that the hostname is proxied through Cloudflare (not DNS only) and that TLS 1.3 is enabled for the zone.',
        sources: ['cloudflare'],
      };
    case 'cloudfront':
      return {
        fix: 'This host is served through Amazon CloudFront, which supports X25519MLKEM768 for visitor connections on every security policy with no setup, over TLS 1.3 only. Check that this hostname is served by a CloudFront distribution and not by something in front of it.',
        sources: ['cloudfront'],
      };
    case 'aws-alb':
      return {
        fix: 'This host is on an AWS Application Load Balancer. Switch its HTTPS listener to a post-quantum security policy, for example ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09, which supports X25519MLKEM768 on TLS 1.3 and still serves older clients.',
        sources: ['alb'],
      };
    default:
      return {
        fix: 'Ask your hosting or CDN provider whether they support X25519MLKEM768 and by when. If you run the server yourself, use a TLS library with ML-KEM support: OpenSSL 3.5 or later offers and accepts X25519MLKEM768 by default. A CDN that already supports it (for example Cloudflare or CloudFront) can cover the visitor connection, but the connection from the CDN to your own server stays classical unless that server supports it too.',
        sources: ['openssl', 'rfc10024'],
      };
  }
};

const grade = (s: number) => (s >= 85 ? 'A' : s >= 70 ? 'B' : s >= 50 ? 'C' : s >= 30 ? 'D' : 'F');

const results = entities.map(e => {
  const all = hosts[e.id] ?? [];
  const checked = all.filter(h => ['hybrid', 'classical', 'tls12_only'].includes(h.status));
  const skipped = all.filter(h => !checked.includes(h));
  const quotes = classified[e.id] ?? [];
  const support = quotes.filter(q => q.label === 'plan_or_support');
  const mention = quotes.filter(q => q.label === 'mention_only');
  const stmtPoints = support.length > 0 ? 20 : mention.length > 0 ? 10 : 0;

  const n = checked.length;
  const hybridN = checked.filter(h => h.status === 'hybrid').length;
  const tls13N = checked.filter(h => h.tls13).length;
  const score = n === 0 ? 0 : Math.round((60 * hybridN) / n + (20 * tls13N) / n + stmtPoints);

  const gaps: Gap[] = [];
  const who = e.kind === 'vendor' ? `${e.name}: ` : '';
  const ask = e.kind === 'vendor';
  const list = (hs: string[]) => (hs.length === 1 ? hs[0]! : `${hs.slice(0, -1).join(', ')} and ${hs[hs.length - 1]}`);
  const noTls13 = checked.filter(h => !h.tls13).map(h => h.host);
  if (noTls13.length) {
    gaps.push({
      id: 'no_tls13',
      severity: 'high',
      host: noTls13.join(', '),
      what: `${who}${list(noTls13)} only completed a handshake on TLS 1.2 or older. Hybrid post-quantum key exchange needs TLS 1.3.`,
      fix: ask
        ? `Ask ${e.name} when ${list(noTls13)} will support TLS 1.3, since it is a prerequisite for post-quantum key exchange.`
        : 'Turn on TLS 1.3 on the server, load balancer or CDN that answers for these hosts. Post-quantum key exchange only works over TLS 1.3.',
      sources: ['cloudflare', 'cloudfront'],
    });
  }
  // One gap per hosting provider, so the same fix is not repeated for every host.
  const classicalByProvider = new Map<string, string[]>();
  for (const h of checked.filter(h => h.tls13 && h.status === 'classical')) classicalByProvider.set(h.provider, [...(classicalByProvider.get(h.provider) ?? []), h.host]);
  for (const [provider, hs] of classicalByProvider) {
    const f = hybridFix(provider);
    gaps.push({
      id: classicalByProvider.size > 1 ? `no_hybrid:${provider}` : 'no_hybrid',
      severity: 'high',
      host: hs.join(', '),
      what: `${who}${list(hs)} did not accept the hybrid ML-KEM key exchange (X25519MLKEM768) and fell back to a classical key exchange. Traffic recorded today could be decrypted later by a large enough quantum computer.`,
      fix: ask
        ? `Ask ${e.name} when ${list(hs)} will support X25519MLKEM768, the hybrid group defined in RFC 10024, and note the answer in your vendor risk file.`
        : f.fix,
      sources: ask ? ['rfc10024'] : f.sources,
    });
  }
  if (stmtPoints === 0) {
    gaps.push({
      id: 'no_statement',
      severity: 'medium',
      host: null,
      what: `${who}We did not find a post-quantum statement or plan on ${e.domain}. That can mean the search missed it, so check your own site too.`,
      fix: ask
        ? `Ask ${e.name} for their post-quantum migration plan and dates, for example in your next security review or questionnaire.`
        : 'Publish a short statement on your security or trust page: what you have already moved to post-quantum key exchange, what is still to do, and a target date. NIST says quantum-vulnerable public-key cryptography will be deprecated after 2030 and disallowed after 2035, so customers and auditors will ask.',
      sources: ['ir8547'],
    });
  } else if (support.length === 0) {
    gaps.push({
      id: 'mention_only',
      severity: 'medium',
      host: null,
      what: `${who}${e.domain} mentions post-quantum cryptography but does not say what it supports or plans.`,
      fix: ask
        ? `Ask ${e.name} what they have deployed and when the rest is due.`
        : 'Add one clear line to that page: what is live today, what is planned and by when.',
      sources: ['ir8547'],
    });
  }
  for (const h of skipped) {
    gaps.push({
      id: `not_checked:${h.host}`,
      severity: 'low',
      host: h.host,
      what: `${h.host} was not scored: ${h.detail.charAt(0).toLowerCase()}${h.detail.slice(1)}.`,
      fix: 'No action needed if this host is not meant to serve HTTPS. If it should, fix the DNS or HTTPS setup and run the check again.',
      sources: [],
    });
  }

  const real = gaps.filter(g => g.severity !== 'low');
  const ready = n > 0 && hybridN === n && tls13N === n && support.length > 0;
  let headline: string;
  if (n === 0) headline = 'Could not check: no host answered an HTTPS handshake.';
  else if (ready) headline = `Ready: every checked host uses hybrid ML-KEM key exchange on TLS 1.3 and a post-quantum statement is published.`;
  else headline = `Not ready: ${real.length} ${real.length === 1 ? 'gap' : 'gaps'} to close (${hybridN} of ${n} hosts use hybrid key exchange).`;

  return {
    id: e.id,
    kind: e.kind,
    name: e.name,
    domain: e.domain,
    ready,
    verdict: n === 0 ? 'Could not check' : ready ? 'Ready' : 'Not ready',
    headline,
    score,
    grade: n === 0 ? '-' : grade(score),
    breakdown: { hybrid: n ? Math.round((60 * hybridN) / n) : 0, tls13: n ? Math.round((20 * tls13N) / n) : 0, statement: stmtPoints },
    hosts: all,
    hostsChecked: n,
    hostsHybrid: hybridN,
    statements: support.concat(mention).slice(0, 3),
    gaps,
  };
});

const result = { results, sources: SOURCES, warnings };
