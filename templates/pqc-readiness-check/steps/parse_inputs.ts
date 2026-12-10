// Turns the pasted domains and vendors into a clean list of things to check, four hosts each (the domain, www, api and app, the same set the free Webcrawl checker tests).
const { domains, vendors } = input_data as { domains?: unknown; vendors?: unknown };

const MAX_DOMAINS = 5;
const MAX_VENDORS = 10;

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

const result = { entities, warnings, checkedOn: new Date().toISOString().slice(0, 10) };
