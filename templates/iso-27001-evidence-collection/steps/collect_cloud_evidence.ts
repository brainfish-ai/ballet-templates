const { quarter_label } = input_data as { quarter_label?: string };

const url = metaphor.secret('CLOUD_EVIDENCE_API_URL');
const token = metaphor.secret('CLOUD_EVIDENCE_API_TOKEN');

const res = await fetch(url, {
  method: 'GET',
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  },
});

if (!res.ok) {
  throw new Error(`Cloud evidence fetch failed: ${res.status} ${await res.text()}`);
}

const payload = await res.json();
const controls = Array.isArray(payload)
  ? payload
  : Array.isArray((payload as { controls?: unknown[] })?.controls)
    ? (payload as { controls: unknown[] }).controls
    : Array.isArray((payload as { evidence?: unknown[] })?.evidence)
      ? (payload as { evidence: unknown[] }).evidence
      : [payload];

const evidence = {
  source: 'cloud',
  framework: 'iso-27001',
  quarter_label: quarter_label || new Date().toISOString().slice(0, 7),
  collected_at: new Date().toISOString(),
  control_count: controls.length,
  controls: controls.slice(0, 100),
};

const result = { evidence };