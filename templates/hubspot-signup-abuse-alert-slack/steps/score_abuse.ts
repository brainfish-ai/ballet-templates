const { submission, source_ip, high_risk_threshold } = input_data as {
  submission: {
    email: string;
    name?: string | null;
    fields?: Record<string, string>;
  };
  source_ip?: string;
  high_risk_threshold?: number | string;
};

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'tempmail.com',
  'yopmail.com',
  'throwaway.email',
  'sharklasers.com',
  'trashmail.com',
]);

const BLOCKED_TLDS = new Set(['.xyz', '.top', '.icu', '.buzz', '.click']);

const FREE_MAIL = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

const threshold = Number(high_risk_threshold) > 0 ? Number(high_risk_threshold) : 70;
const email = submission.email || '';
const domain = email.includes('@') ? email.split('@')[1].toLowerCase() : '';
const name = String(submission.name || submission.fields?.firstname || '').trim();
const signals: string[] = [];
let score = 0;

if (DISPOSABLE_DOMAINS.has(domain)) {
  signals.push('disposable_email');
  score += 50;
}

if (FREE_MAIL.has(domain) && Object.keys(submission.fields || {}).length >= 8) {
  signals.push('free_mail_high_field_velocity');
  score += 15;
}

const gibberish = /^[a-z]{8,}$/i.test(name.replace(/\s/g, '')) && !/[aeiou]{2,}/i.test(name);
if (name.length > 0 && (name.length < 2 || gibberish)) {
  signals.push('gibberish_name');
  score += 20;
}

for (const tld of BLOCKED_TLDS) {
  if (domain.endsWith(tld)) {
    signals.push('blocked_tld');
    score += 25;
    break;
  }
}

const ipFromFields =
  submission.fields?.ip
  || submission.fields?.ip_address
  || submission.fields?.hs_ipaddress
  || null;
const ip = (source_ip || ipFromFields || '').trim();
if (ip && ip.split('.').length === 4) {
  const lastOctet = ip.split('.').pop();
  if (lastOctet && Number(lastOctet) > 200) {
    signals.push('suspicious_ip_pattern');
    score += 10;
  }
  signals.push('source_ip_recorded');
}

score = Math.min(100, score);
const high_risk = score >= threshold || signals.includes('disposable_email');

const scoreResult = {
  score,
  high_risk,
  threshold,
  signals,
  domain,
  scored_at: new Date().toISOString(),
};

const result = { score: scoreResult };