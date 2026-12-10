// Turns the pasted domains and vendors into a clean list of things to check, four hosts each (the domain, www, api and app, the same set the free Webcrawl checker tests).
// Optional: extra hosts (apps, APIs, admin portals, SSH servers) and GitHub repositories to scan.
const { domains, vendors, extra_hosts, github_repos } = input_data as { domains?: unknown; vendors?: unknown; extra_hosts?: unknown; github_repos?: unknown };

const MAX_DOMAINS = 5;
const MAX_VENDORS = 10;
const MAX_EXTRA_HOSTS = 10;
const MAX_REPOS = 3;

const toList = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(x => String(x ?? '').trim()).filter(Boolean);
  if (typeof v === 'string') return v.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean);
  return [];
};

const HOSTNAME = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const warnings: string[] = [];

const clean = (raw: string): string | null => {
  let d = raw.toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').split(/[/?#]/)[0]!.replace(/:\d+$/, '').replace(/\.$/, '');
  d = d.replace(/^www\./, '');
  return HOSTNAME.test(d) ? d : null;
};

type Entity = { id: string; kind: 'own' | 'vendor'; name: string; domain: string; hosts: string[] };
const entities: Entity[] = [];
const seen = new Set<string>();

const add = (kind: 'own' | 'vendor', raw: string, limit: number, count: number) => {
  // Vendors can be written as "Name=domain.com".
  const eq = raw.indexOf('=');
  const label = kind === 'vendor' && eq > 0 ? raw.slice(0, eq).trim() : '';
  const domain = clean(eq > 0 && kind === 'vendor' ? raw.slice(eq + 1) : raw);
  if (!domain) return warnings.push(`Skipped "${raw}": that does not look like a domain name.`), count;
  if (seen.has(domain)) return warnings.push(`Skipped "${raw}": ${domain} is already in the list.`), count;
  if (count >= limit) return warnings.push(`Skipped ${domain}: this template checks up to ${limit} ${kind === 'own' ? 'domains' : 'vendors'} per run.`), count;
  seen.add(domain);
  entities.push({ id: `${kind}:${domain}`, kind, name: label || domain, domain, hosts: [domain, `www.${domain}`, `api.${domain}`, `app.${domain}`] });
  return count + 1;
};

let own = 0;
for (const raw of toList(domains)) own = add('own', raw, MAX_DOMAINS, own);
let ven = 0;
for (const raw of toList(vendors)) ven = add('vendor', raw, MAX_VENDORS, ven);

if (own + ven === 0) throw new Error('Add at least one domain to check, for example example.com.');

// Extra hosts: "host", "host:port" or "ssh://host". Port 22 (or ssh://) means an SSH check, any other port a TLS check.
type Extra = { host: string; port: number; kind: 'tls' | 'ssh' };
const extraHosts: Extra[] = [];
for (const raw of toList(extra_hosts)) {
  const ssh = /^ssh:\/\//i.test(raw);
  const s = raw.toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').split(/[/?#]/)[0]!.replace(/\.$/, '');
  const m = s.match(/^([^:]+)(?::(\d{1,5}))?$/);
  const host = m?.[1] ?? '';
  const port = m?.[2] ? Number(m[2]) : ssh ? 22 : 443;
  if (!HOSTNAME.test(host) || port < 1 || port > 65535) {
    warnings.push(`Skipped extra host "${raw}": use a hostname, optionally with a port, for example app.example.com:8443.`);
    continue;
  }
  const kind = ssh || port === 22 ? 'ssh' : 'tls';
  if (extraHosts.some(x => x.host === host && x.port === port)) continue;
  if (extraHosts.length >= MAX_EXTRA_HOSTS) {
    warnings.push(`Skipped extra host ${host}: this template checks up to ${MAX_EXTRA_HOSTS} extra hosts per run.`);
    continue;
  }
  extraHosts.push({ host, port, kind });
}

// GitHub repositories: "owner/repo" or a github.com link. Read through your connected GitHub integration.
const githubRepos: { owner: string; repo: string }[] = [];
for (const raw of toList(github_repos)) {
  const m = raw.trim().replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\.git$/, '').replace(/\/+$/, '').match(/^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})$/);
  if (!m) {
    warnings.push(`Skipped repository "${raw}": use owner/repo, for example acme/website.`);
    continue;
  }
  if (githubRepos.some(r => r.owner === m[1] && r.repo === m[2])) continue;
  if (githubRepos.length >= MAX_REPOS) {
    warnings.push(`Skipped repository ${m[1]}/${m[2]}: this template scans up to ${MAX_REPOS} repositories per run.`);
    continue;
  }
  githubRepos.push({ owner: m[1]!, repo: m[2]! });
}

// Mail is checked for your own domains only.
const mailDomains = entities.filter(e => e.kind === 'own').map(e => e.domain);

const result = { entities, extraHosts, githubRepos, mailDomains, warnings, checkedOn: new Date().toISOString().slice(0, 10) };
