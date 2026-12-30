const { reports } = input_data as {
  reports: Array<{
    message_id: string;
    subject?: string;
    body_preview?: string;
    headers?: Array<{ name: string; value: string }>;
    from?: string | null;
  }>;
};

const URL_RE = /https?:\/\/[^\s<>"']+/gi;
const IP_URL_RE = /^https?:\/\/(\d{1,3}\.){3}\d{1,3}/i;

function headerMap(headers: Array<{ name: string; value: string }> | undefined) {
  const map = new Map<string, string>();
  for (const h of headers || []) {
    map.set(h.name.toLowerCase(), h.value);
  }
  return map;
}

const scored = (reports || []).map((report) => {
  const reasons: string[] = [];
  let risk_score = 0;

  const text = `${report.subject || ''}\n${report.body_preview || ''}`;
  const urls = [...text.matchAll(URL_RE)].map((m) => m[0]).slice(0, 20);

  if (urls.length > 5) {
    risk_score += 15;
    reasons.push('many_urls_in_body');
  }

  for (const url of urls) {
    if (IP_URL_RE.test(url)) {
      risk_score += 25;
      reasons.push('url_uses_raw_ip');
      break;
    }
    try {
      const host = new URL(url).hostname.toLowerCase();
      if (host.split('.').length >= 4) {
        risk_score += 10;
        reasons.push('deep_subdomain_url');
      }
      if (/\d/.test(host.replace(/\./g, ''))) {
        risk_score += 10;
        reasons.push('hostname_contains_digits');
      }
    } catch {
      risk_score += 5;
      reasons.push('malformed_url');
    }
  }

  const headers = headerMap(report.headers);
  const auth = headers.get('authentication-results') || '';
  const spf = /spf=fail/i.test(auth);
  const dkim = /dkim=fail/i.test(auth);
  const dmarc = /dmarc=fail/i.test(auth);
  if (spf) {
    risk_score += 20;
    reasons.push('spf_fail');
  }
  if (dkim) {
    risk_score += 15;
    reasons.push('dkim_fail');
  }
  if (dmarc) {
    risk_score += 15;
    reasons.push('dmarc_fail');
  }

  const from = String(report.from || '').toLowerCase();
  if (from && urls.some((u) => u.toLowerCase().includes(from.split('@')[1] || '____'))) {
    risk_score -= 5;
  }

  const subject = String(report.subject || '').toLowerCase();
  if (/urgent|password|verify|invoice|wire/i.test(subject)) {
    risk_score += 10;
    reasons.push('urgent_subject_language');
  }

  risk_score = Math.max(0, Math.min(100, risk_score));
  const band = risk_score >= 60 ? 'high' : risk_score >= 35 ? 'medium' : 'low';

  return {
    message_id: report.message_id,
    risk_score,
    band,
    reasons,
    url_count: urls.length,
    sample_urls: urls.slice(0, 3).map((u) => u.slice(0, 120)),
  };
});

const result = {
  scored,
  summary: {
    count: scored.length,
    high: scored.filter((s) => s.band === 'high').length,
    medium: scored.filter((s) => s.band === 'medium').length,
    low: scored.filter((s) => s.band === 'low').length,
    scored_at: new Date().toISOString(),
  },
};