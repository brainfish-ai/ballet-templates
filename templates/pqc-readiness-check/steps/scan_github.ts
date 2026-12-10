// Optional crypto inventory from your GitHub repositories, read through your connected GitHub integration.
// Fixed rules only: runtime versions that decide post-quantum TLS, settings that pin classical or old TLS,
// classical key generation, and keys or certificates committed to the repo.
// Findings carry a file path and line number. File contents and key material are never copied into the output.
const cryptoMod: any = await import('node:crypto');

const { repos } = input_data as { repos: { owner: string; repo: string }[] };

const MAX_FILES = 300;
const MAX_BYTES = 200_000;
const MAX_FINDINGS = 150;

const SOURCES: Record<string, { title: string; url: string }> = {
  ir8547: { title: 'NIST IR 8547, Transition to Post-Quantum Cryptography Standards (final, Oct 2026)', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
  cisa_inventory: { title: 'CISA: Strategy for migrating to automated post-quantum cryptography discovery and inventory tools', url: 'https://www.cisa.gov/resources-tools/resources/strategy-migrating-automated-post-quantum-cryptography-discovery-and-inventory-tools' },
  cisa_readiness: { title: 'CISA, NSA and NIST: Quantum-readiness, migration to post-quantum cryptography', url: 'https://www.cisa.gov/resources-tools/resources/quantum-readiness-migration-post-quantum-cryptography' },
  go124: { title: 'Go 1.24 release notes: X25519MLKEM768 on by default in crypto/tls', url: 'https://go.dev/doc/go1.24' },
  node: { title: 'Node.js release index: bundled OpenSSL version per release (OpenSSL 3.5 from 22.20.0, 24.5.0 and 25.0.0)', url: 'https://nodejs.org/dist/index.json' },
  jep527: { title: 'JEP 527: post-quantum hybrid key exchange for TLS 1.3 (JDK 27, backported to 25.0.5)', url: 'https://openjdk.org/jeps/527' },
  jdk_backport: { title: 'JDK-8377391: hybrid key exchange release note and fix versions', url: 'https://bugs.openjdk.org/browse/JDK-8377391' },
  openssl: { title: 'OpenSSL 3.5 release notes', url: 'https://openssl.org/news/openssl-3.5-notes/' },
  alb: { title: 'AWS Application Load Balancer security policies', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html' },
  cloudfront: { title: 'AWS CloudFront: supported protocols and ciphers (viewer connections)', url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/secure-connections-supported-viewer-protocols-ciphers.html' },
  rfc10024: { title: 'RFC 10024, hybrid key agreement for TLS 1.3 (X25519MLKEM768)', url: 'https://www.rfc-editor.org/info/rfc10024' },
  fips204: { title: 'NIST FIPS 204, ML-DSA signature standard', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
};

type Category = 'runtime' | 'tls_config' | 'key_generation' | 'key_material';
type Finding = { id: string; repo: string; path: string; line: number | null; rule: string; category: Category; severity: 'high' | 'medium' | 'low'; what: string; fix: string; sources: string[] };
type Runtime = { repo: string; path: string; line: number | null; runtime: string; version: string; status: 'ready' | 'check' | 'not_ready' | 'info'; note: string };

const SKIP_DIR = /(^|\/)(node_modules|vendor|third_party|dist|build|out|target|coverage|\.git|\.next|\.venv|venv|__pycache__)\//;
const KEY_PATH = /(^|\/)(id_rsa|id_dsa|id_ecdsa|id_ed25519)$|\.(pem|key|crt|cer|p12|pfx|jks|keystore)$/i;
const CODE = /\.(go|js|mjs|cjs|ts|tsx|jsx|java|kt|scala|py|rb|rs|cs|php|swift)$/i;
const CONFIG = /(^|\/)(Dockerfile[^/]*|[^/]*\.dockerfile|go\.mod|package\.json|\.nvmrc|\.node-version|\.tool-versions|\.java-version|\.python-version|pom\.xml|build\.gradle(\.kts)?|[^/]*nginx[^/]*\.conf|[^/]*\.conf|[^/]*\.cnf|[^/]*\.tf|[^/]*\.ya?ml|[^/]*\.toml|[^/]*\.properties)$/i;
const TESTY = /(^|\/)(test|tests|__tests__|spec|specs|fixtures?|mocks?|examples?|testdata)\/|\.(test|spec)\.[a-z]+$/i;
const LOCKFILE = /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|poetry\.lock|Pipfile\.lock|go\.sum|Cargo\.lock|composer\.lock|Gemfile\.lock)$/;

const cmp = (a: number[], b: number[]) => { for (let i = 0; i < 3; i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (d) return d; } return 0; };
const nums = (v: string) => (v.match(/\d+/g) ?? []).slice(0, 3).map(Number);

// Thresholds, each from a vendor source above.
const judgeNode = (v: string): [Runtime['status'], string] => {
  const n = nums(v);
  const exact = n.length >= 3;
  const [maj] = n;
  if (maj == null) return ['info', 'Version not readable'];
  if (maj >= 25) return ['ready', 'Bundles OpenSSL 3.5 or newer, which offers X25519MLKEM768 by default'];
  const need: Record<number, number[]> = { 22: [22, 20, 0], 24: [24, 5, 0] };
  if (need[maj]) {
    if (exact) return cmp(n, need[maj]!) >= 0 ? ['ready', `Bundles OpenSSL 3.5 (from ${need[maj]!.join('.')})`] : ['not_ready', `Bundles OpenSSL older than 3.5; ${need[maj]!.join('.')} or newer bundles 3.5`];
    return ['check', `Node ${maj} bundles OpenSSL 3.5 from ${need[maj]!.join('.')}; make sure you run that release or newer`];
  }
  return ['not_ready', `No Node ${maj} release bundles OpenSSL 3.5; move to Node 22.20.0+, 24.5.0+ or 25+`];
};
const judgeGo = (v: string): [Runtime['status'], string] => {
  const n = nums(v);
  if (n.length < 2) return ['info', 'Version not readable'];
  return cmp(n, [1, 24, 0]) >= 0 ? ['ready', 'Go 1.24+ turns on X25519MLKEM768 by default in crypto/tls'] : ['not_ready', 'Go before 1.24 does not offer X25519MLKEM768 by default; move to Go 1.24 or newer'];
};
const judgeJava = (v: string): [Runtime['status'], string] => {
  const n = nums(v);
  const maj = n[0] === 1 ? n[1] : n[0];
  if (maj == null) return ['info', 'Version not readable'];
  if (maj >= 27) return ['ready', 'JDK 27+ offers X25519MLKEM768 by default (JEP 527)'];
  if (maj === 25) return n.length >= 3 && n[0] === 25 ? (cmp(n, [25, 0, 5]) >= 0 ? ['ready', 'JDK 25.0.5+ has the hybrid key exchange backport'] : ['not_ready', 'Move to JDK 25.0.5 or newer for the hybrid key exchange backport']) : ['check', 'JDK 25.0.5 and newer have the hybrid key exchange backport; make sure you run that update'];
  if (maj === 17 || maj === 21) return ['check', `Only Oracle JDK ${maj === 17 ? '17.0.22' : '21.0.14'} and newer list the backport; other JDK ${maj} builds may not have it`];
  return ['not_ready', `JDK ${maj} does not offer the hybrid key exchange; move to JDK 25.0.5+ or 27+`];
};
const judgeOpenssl = (v: string): [Runtime['status'], string] => (cmp(nums(v), [3, 5, 0]) >= 0 ? ['ready', 'OpenSSL 3.5+ offers X25519MLKEM768 by default'] : ['not_ready', 'OpenSSL before 3.5 does not offer X25519MLKEM768; move to 3.5 or newer']);
const RUNTIME_SOURCES: Record<string, string[]> = { Node: ['node'], Go: ['go124'], Java: ['jep527', 'jdk_backport'], OpenSSL: ['openssl'], Python: ['openssl'] };

type LineRule = { rule: string; category: Category; files: RegExp; re: RegExp; unless?: RegExp; severity: Finding['severity']; what: string; fix: string; sources: string[] };
const RULES: LineRule[] = [
  { rule: 'go_curve_pin', category: 'tls_config', files: /\.go$/, re: /CurvePreferences\s*[:=]/, unless: /MLKEM/i, severity: 'medium', what: 'Go TLS curve list is set by hand and leaves out X25519MLKEM768.', fix: 'Remove CurvePreferences to use the Go 1.24+ default, or put tls.X25519MLKEM768 first in the list.', sources: ['go124'] },
  { rule: 'go_mlkem_off', category: 'tls_config', files: /./, re: /(GODEBUG|go:debug)[^\n]*tlsmlkem=0/, severity: 'high', what: 'The Go setting tlsmlkem=0 turns off the post-quantum key exchange.', fix: 'Remove tlsmlkem=0 unless a specific old server needs it, and fix that server instead.', sources: ['go124'] },
  { rule: 'old_tls_min', category: 'tls_config', files: /\.go$/, re: /MinVersion\s*:\s*tls\.VersionTLS1[01]\b/, severity: 'high', what: 'TLS 1.0 or 1.1 is still allowed.', fix: 'Set MinVersion to tls.VersionTLS12 at least, and prefer TLS 1.3, which the hybrid key exchange needs.', sources: ['rfc10024'] },
  { rule: 'node_curve_pin', category: 'tls_config', files: /\.(js|mjs|cjs|ts|tsx)$/, re: /ecdhCurve\s*:\s*['"`]/, unless: /MLKEM/i, severity: 'medium', what: 'Node TLS curve list is set by hand and leaves out X25519MLKEM768.', fix: "Remove ecdhCurve to use the default, or start the list with 'X25519MLKEM768' on a Node release that bundles OpenSSL 3.5.", sources: ['node', 'openssl'] },
  { rule: 'old_tls_min', category: 'tls_config', files: /\.(js|mjs|cjs|ts|tsx)$/, re: /minVersion\s*:\s*['"`]TLSv1(\.1)?['"`]|secureProtocol\s*:\s*['"`]TLSv1(_1)?_method/, severity: 'high', what: 'TLS 1.0 or 1.1 is still allowed.', fix: "Set minVersion to 'TLSv1.2' at least, and prefer TLS 1.3, which the hybrid key exchange needs.", sources: ['rfc10024'] },
  { rule: 'nginx_curve_pin', category: 'tls_config', files: /\.conf$/, re: /^\s*ssl_ecdh_curve\s+[^;]+;/, unless: /MLKEM/i, severity: 'medium', what: 'nginx ssl_ecdh_curve leaves out X25519MLKEM768.', fix: 'With nginx built against OpenSSL 3.5 or newer, use ssl_ecdh_curve X25519MLKEM768:X25519:prime256v1; or remove the line to use the OpenSSL default.', sources: ['openssl', 'rfc10024'] },
  { rule: 'nginx_no_tls13', category: 'tls_config', files: /\.conf$/, re: /^\s*ssl_protocols\s+[^;]+;/, unless: /TLSv1\.3/, severity: 'high', what: 'nginx ssl_protocols does not include TLS 1.3, so the hybrid key exchange cannot be used.', fix: 'Add TLSv1.3 to ssl_protocols, for example ssl_protocols TLSv1.2 TLSv1.3;', sources: ['rfc10024'] },
  { rule: 'nginx_old_tls', category: 'tls_config', files: /\.conf$/, re: /^\s*ssl_protocols\s+[^;]*\bTLSv1(\.1)?\b(?!\.[23])[^;]*;/, severity: 'medium', what: 'nginx ssl_protocols still allows TLS 1.0 or 1.1.', fix: 'Remove TLSv1 and TLSv1.1 from ssl_protocols.', sources: ['rfc10024'] },
  { rule: 'alb_policy_not_pq', category: 'tls_config', files: /\.tf$/, re: /^\s*ssl_policy\s*=\s*"ELBSecurityPolicy-[^"]*"/, unless: /-PQ-/, severity: 'medium', what: 'The AWS load balancer listener uses a security policy without post-quantum key exchange.', fix: 'Switch ssl_policy to a post-quantum policy such as ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09.', sources: ['alb'] },
  { rule: 'cloudfront_old_tls', category: 'tls_config', files: /\.tf$/, re: /^\s*minimum_protocol_version\s*=\s*"(SSLv3|TLSv1|TLSv1_2016|TLSv1\.1_2016)"/, severity: 'medium', what: 'The CloudFront distribution still accepts TLS 1.0 or 1.1 from visitors.', fix: 'Set minimum_protocol_version to TLSv1.2_2021 or newer. CloudFront offers X25519MLKEM768 to TLS 1.3 visitors.', sources: ['cloudfront'] },
  { rule: 'java_groups_pin', category: 'tls_config', files: /\.(java|kt|scala|properties|conf|ya?ml|sh)$|Dockerfile/, re: /jdk\.tls\.namedGroups/, unless: /mlkem/i, severity: 'medium', what: 'The Java TLS group list is set by hand and leaves out X25519MLKEM768.', fix: 'Remove jdk.tls.namedGroups to use the default on JDK 25.0.5+ or 27+, or put X25519MLKEM768 first.', sources: ['jep527'] },
  { rule: 'old_tls_min', category: 'tls_config', files: /\.(java|kt|scala)$/, re: /setEnabledProtocols\([^)]*["']TLSv1(\.1)?["']/, severity: 'high', what: 'TLS 1.0 or 1.1 is still enabled.', fix: 'Enable only TLSv1.2 and TLSv1.3.', sources: ['rfc10024'] },
  { rule: 'old_tls_min', category: 'tls_config', files: /\.py$/, re: /PROTOCOL_TLSv1(_1)?\b|TLSVersion\.TLSv1(_1)?\b/, severity: 'high', what: 'TLS 1.0 or 1.1 is still allowed.', fix: 'Use ssl.TLSVersion.TLSv1_2 or newer as the minimum and prefer TLS 1.3.', sources: ['rfc10024'] },
  { rule: 'python_curve_pin', category: 'tls_config', files: /\.py$/, re: /set_ecdh_curve\(/, severity: 'medium', what: 'The Python TLS curve is set by hand to a single classical curve.', fix: 'Remove set_ecdh_curve so OpenSSL 3.5+ can offer X25519MLKEM768 by default.', sources: ['openssl'] },
  { rule: 'openssl_groups_pin', category: 'tls_config', files: /\.(cnf|conf)$/, re: /^\s*(Groups|Curves)\s*=/, unless: /MLKEM/i, severity: 'medium', what: 'An OpenSSL config sets the TLS groups and leaves out X25519MLKEM768.', fix: 'Remove the Groups line to use the OpenSSL 3.5 default, or put X25519MLKEM768 first.', sources: ['openssl'] },
  { rule: 'classical_keygen', category: 'key_generation', files: CODE, re: /generateKeyPair(Sync)?\(\s*['"`](rsa|ec|dsa)['"`]|createECDH\(|rsa\.GenerateKey\(|ecdsa\.GenerateKey\(|ecdh\.P(256|384|521)\(\)|KeyPairGenerator\.getInstance\(\s*"(RSA|EC|DSA)"|rsa\.generate_private_key\(|ec\.generate_private_key\(|RSA\.generate\(/, severity: 'medium', what: 'Code creates RSA or elliptic-curve keys, which a large quantum computer could break.', fix: 'List what each key protects and for how long. Plan to move key exchange to ML-KEM (FIPS 203) and signatures to ML-DSA (FIPS 204) as your libraries support them.', sources: ['ir8547', 'fips204'] },
  { rule: 'classical_keygen', category: 'key_generation', files: /\.(sh|bash|ya?ml|mk)$|Makefile|Dockerfile/, re: /openssl\s+(genrsa|ecparam\s+-genkey|req\s[^\n]*-newkey\s+(rsa|ec))|ssh-keygen\s[^\n]*-t\s+(rsa|ecdsa|dsa)/, severity: 'medium', what: 'A script creates RSA or elliptic-curve keys, which a large quantum computer could break.', fix: 'Record what these keys protect and how long they live. Prefer short-lived keys, and plan the move to ML-KEM and ML-DSA.', sources: ['ir8547', 'fips204'] },
];

const findings: Finding[] = [];
const runtimes: Runtime[] = [];
const notes: string[] = [];
const stats: Record<string, { files: number; scanned: number; skipped: number; truncated: boolean; private: boolean | null }> = {};

const call = async (op: string, params: any) => {
  const r: any = await metaphor.integration('github', op, params);
  if (!r?.ok) throw new Error(r?.error?.message ?? 'GitHub request failed');
  return r.data;
};

const addRuntime = (repo: string, path: string, line: number | null, runtime: string, version: string, judged: [Runtime['status'], string]) => {
  const [status, note] = judged;
  runtimes.push({ repo, path, line, runtime, version, status, note });
  if (status === 'not_ready' || status === 'check') {
    findings.push({ id: `runtime:${repo}:${path}:${line ?? 0}:${runtime}`, repo, path, line, rule: `runtime_${runtime.toLowerCase()}`, category: 'runtime', severity: status === 'not_ready' ? 'high' : 'low', what: `${runtime} ${version}: ${note}.`, fix: status === 'not_ready' ? `Upgrade ${runtime} to a version that offers X25519MLKEM768 by default.` : `Check the exact ${runtime} version you deploy.`, sources: RUNTIME_SOURCES[runtime] ?? [] });
  }
};

const scanRuntimes = (repo: string, path: string, lines: string[]) => {
  const base = path.split('/').pop()!;
  lines.forEach((l, i) => {
    const ln = i + 1;
    let m: RegExpMatchArray | null;
    if (base === 'go.mod' && (m = l.match(/^\s*(?:go|toolchain\s+go)\s*(\d+\.\d+(?:\.\d+)?)\s*$/))) addRuntime(repo, path, ln, 'Go', m[1]!, judgeGo(m[1]!));
    if (/Dockerfile|\.dockerfile$/i.test(base) && (m = l.match(/^\s*FROM\s+(?:--platform=\S+\s+)?(?:[\w.-]+\/)*([\w.-]+):(\d+(?:\.\d+){0,2})/i))) {
      const [img, ver] = [m[1]!.toLowerCase(), m[2]!];
      if (img === 'node') addRuntime(repo, path, ln, 'Node', ver, judgeNode(ver));
      else if (img === 'golang') addRuntime(repo, path, ln, 'Go', ver, judgeGo(ver));
      else if (/^(eclipse-temurin|openjdk|amazoncorretto|ibmjava|sapmachine)$/.test(img)) addRuntime(repo, path, ln, 'Java', ver, judgeJava(ver));
      else if (img === 'python') runtimes.push({ repo, path, line: ln, runtime: 'Python', version: ver, status: 'info', note: 'Python uses the OpenSSL in the image; it offers X25519MLKEM768 by default only with OpenSSL 3.5 or newer' });
    }
    if (/Dockerfile|\.dockerfile$/i.test(base) && (m = l.match(/\bopenssl[=-](\d+\.\d+(?:\.\d+)?)/i))) addRuntime(repo, path, ln, 'OpenSSL', m[1]!, judgeOpenssl(m[1]!));
    if ((base === '.nvmrc' || base === '.node-version') && ln === 1 && (m = l.match(/^\s*v?(\d+(?:\.\d+){0,2})\s*$/))) addRuntime(repo, path, ln, 'Node', m[1]!, judgeNode(m[1]!));
    if (base === '.java-version' && ln === 1 && (m = l.match(/(\d+(?:\.\d+){0,2})/))) addRuntime(repo, path, ln, 'Java', m[1]!, judgeJava(m[1]!));
    if (base === '.tool-versions' && (m = l.match(/^\s*(nodejs|golang|java)\s+\D*(\d+(?:\.\d+){0,2})/))) {
      const rt = m[1] === 'nodejs' ? 'Node' : m[1] === 'golang' ? 'Go' : 'Java';
      addRuntime(repo, path, ln, rt, m[2]!, rt === 'Node' ? judgeNode(m[2]!) : rt === 'Go' ? judgeGo(m[2]!) : judgeJava(m[2]!));
    }
    if (base === 'pom.xml' && (m = l.match(/<(?:java\.version|maven\.compiler\.(?:release|source|target))>\s*(\d+(?:\.\d+)?)\s*</))) addRuntime(repo, path, ln, 'Java', m[1]!, judgeJava(m[1]!));
    if (/^build\.gradle/.test(base) && (m = l.match(/JavaLanguageVersion\.of\(\s*(\d+)\s*\)|sourceCompatibility\s*=\s*['"]?(?:JavaVersion\.VERSION_)?(\d+)/))) addRuntime(repo, path, ln, 'Java', (m[1] ?? m[2])!, judgeJava((m[1] ?? m[2])!));
    if (/\.ya?ml$/.test(base) && path.startsWith('.github/workflows/') && (m = l.match(/^\s*node-version\s*:\s*['"]?v?(\d+(?:\.\d+){0,2})/))) addRuntime(repo, path, ln, 'Node', m[1]!, judgeNode(m[1]!));
  });
  if (base === 'package.json') {
    const i = lines.findIndex(l => /"node"\s*:\s*"/.test(l));
    if (i >= 0 && lines.slice(0, i).some(l => /"engines"\s*:/.test(l))) {
      const v = lines[i]!.match(/"node"\s*:\s*"([^"]+)"/)![1]!;
      const min = v.match(/(\d+(?:\.\d+){0,2})/)?.[1];
      if (min) addRuntime(repo, path, i + 1, 'Node', `${v} (engines)`, /[<^~]/.test(v) && !/>=/.test(v) ? judgeNode(min) : ['check', `engines allows Node ${v}; the deployed version decides. ${judgeNode(min)[1]}`]);
    }
  }
};

const scanLines = (repo: string, path: string, lines: string[]) => {
  const testy = TESTY.test(path);
  const seen = new Set<string>();
  lines.forEach((l, i) => {
    if (l.length > 2000) return; // minified or generated
    if (/\bre:\s*\//.test(l)) return; // a rule table like this one, not a setting
    for (const r of RULES) {
      if (!r.files.test(path) || !r.re.test(l) || (r.unless && r.unless.test(l))) continue;
      const key = `${r.rule}`;
      if (seen.has(key)) continue; // one finding per rule per file; the first line is enough to find it
      seen.add(key);
      findings.push({ id: `${r.rule}:${repo}:${path}:${i + 1}`, repo, path, line: i + 1, rule: r.rule, category: r.category, severity: testy && r.severity !== 'high' ? 'low' : testy ? 'medium' : r.severity, what: testy ? `${r.what} (in test or example code)` : r.what, fix: r.fix, sources: r.sources });
    }
    // Private keys and certificates: report the place, never the content.
    if (/-----BEGIN ((RSA|EC|DSA|OPENSSH|ENCRYPTED) )?PRIVATE KEY-----/.test(l) && !seen.has('pk')) {
      seen.add('pk');
      findings.push({ id: `private_key:${repo}:${path}:${i + 1}`, repo, path, line: i + 1, rule: 'private_key_committed', category: 'key_material', severity: testy ? 'medium' : 'high', what: `A private key is committed to the repository${testy ? ' (in test or example files)' : ''}.`, fix: 'Remove it from the repository and its history, rotate the key, and keep keys in a secrets manager. Anyone with read access to the repo has a copy.', sources: ['cisa_readiness'] });
    }
  });
  const text = lines.join('\n');
  const certs = text.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) ?? [];
  certs.slice(0, 5).forEach(pem => {
    const line = text.slice(0, text.indexOf(pem)).split('\n').length;
    try {
      const c = new cryptoMod.X509Certificate(pem);
      const days = Math.round((Date.parse(c.validTo) - Date.parse(c.validFrom)) / 86400000);
      const algo = c.publicKey?.asymmetricKeyType ?? 'unknown';
      const until = new Date(Date.parse(c.validTo)).getUTCFullYear();
      const long = days > 398 || until > 2030;
      findings.push({ id: `certificate:${repo}:${path}:${line}`, repo, path, line, rule: long ? 'long_lived_certificate' : 'certificate_committed', category: 'key_material', severity: long ? 'medium' : 'low', what: `A ${algo.toUpperCase()} certificate is committed, valid for ${days} days until ${until}.`, fix: long ? 'Plan to replace long-lived RSA or elliptic-curve certificates before NIST deprecates them after 2030, and prefer short-lived certificates issued automatically.' : 'Record it in your inventory with its owner and expiry date.', sources: ['ir8547'] });
    } catch {
      findings.push({ id: `certificate:${repo}:${path}:${line}`, repo, path, line, rule: 'certificate_committed', category: 'key_material', severity: 'low', what: 'A certificate is committed but could not be read.', fix: 'Record it in your inventory with its owner and expiry date.', sources: ['ir8547'] });
    }
  });
};

for (const { owner, repo } of repos ?? []) {
  const full = `${owner}/${repo}`;
  try {
    let isPrivate: boolean | null = null;
    try {
      isPrivate = !!(await call('repos.get', { owner, repo }))?.private;
    } catch {
      // Some public repositories are readable without being listed for the app; carry on.
    }
    const tree = await call('tree.get', { owner, repo });
    const blobs = (tree.entries ?? []).filter((e: any) => e.type === 'blob' && !SKIP_DIR.test(`${e.path}`) && !LOCKFILE.test(e.path));
    const wanted = blobs.filter((e: any) => KEY_PATH.test(e.path) || CONFIG.test(e.path) || CODE.test(e.path)).filter((e: any) => !/\.min\.js$/.test(e.path));
    // Manifests, configs and key files first, then code.
    wanted.sort((a: any, b: any) => Number(CODE.test(a.path)) - Number(CODE.test(b.path)));
    const pick = wanted.filter((e: any) => (e.size ?? 0) <= MAX_BYTES).slice(0, MAX_FILES);
    stats[full] = { files: blobs.length, scanned: 0, skipped: wanted.length - pick.length, truncated: !!tree.truncated, private: isPrivate };
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(8, pick.length) }, async () => {
      while (next < pick.length) {
        const e = pick[next++];
        try {
          const f = await call('contents.get', { owner, repo, path: e.path, lineLimit: 5000 });
          if (f?.type !== 'file' || f.isBinary || typeof f.content !== 'string') {
            if (KEY_PATH.test(e.path) && /\.(p12|pfx|jks|keystore)$/i.test(e.path)) findings.push({ id: `keystore:${full}:${e.path}`, repo: full, path: e.path, line: null, rule: 'keystore_committed', category: 'key_material', severity: 'high', what: 'A key store file is committed to the repository.', fix: 'Remove it from the repository and its history, rotate what it holds, and keep it in a secrets manager.', sources: ['cisa_readiness'] });
            continue;
          }
          const lines = f.content.split(/\r?\n/);
          scanRuntimes(full, e.path, lines);
          scanLines(full, e.path, lines);
          stats[full]!.scanned++;
        } catch {
          stats[full]!.skipped++;
        }
      }
    }));
  } catch (err) {
    notes.push(`Could not read ${full}: ${(err as Error).message}. Check that the Ballet GitHub App can see this repository.`);
  }
}

const rank = { high: 0, medium: 1, low: 2 } as const;
findings.sort((a, b) => rank[a.severity] - rank[b.severity]);
const result = { findings: findings.slice(0, MAX_FINDINGS), runtimes, stats, notes, total: findings.length, sources: SOURCES };
