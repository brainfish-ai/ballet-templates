const { scans, expiry_days_threshold } = input_data as {
  scans: Array<{
    host: string;
    ok: boolean;
    status: string;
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
  }>;
  expiry_days_threshold?: number | string;
};

const thresholdRaw = Number(expiry_days_threshold);
const threshold = Number.isFinite(thresholdRaw) && thresholdRaw >= 0 ? thresholdRaw : 30;

const inventory = (scans ?? []).map((scan) => {
  const expired = scan.days_remaining != null && scan.days_remaining < 0;
  const expiring_soon =
    scan.ok && scan.days_remaining != null && scan.days_remaining >= 0 && scan.days_remaining <= threshold;

  return {
    host: scan.host,
    status: scan.status,
    pass: scan.ok && !expired,
    protocol: scan.protocol,
    authorized: scan.authorized,
    subject_cn: scan.subject_cn,
    issuer: scan.issuer,
    public_key_type: scan.public_key_type,
    fingerprint256: scan.fingerprint256,
    valid_from: scan.valid_from,
    valid_to: scan.valid_to,
    days_remaining: scan.days_remaining,
    expired,
    expiring_soon,
    detail: scan.detail,
  };
});

const alerts = inventory
  .filter((row) => row.expired || row.expiring_soon)
  .sort((a, b) => (a.days_remaining ?? 9999) - (b.days_remaining ?? 9999));

const result = {
  inventory,
  alerts,
  summary: {
    scanned: inventory.length,
    ok: inventory.filter((r) => r.status === 'ok').length,
    failed: inventory.filter((r) => r.status === 'failed' || r.status === 'no_dns' || r.status === 'blocked').length,
    expiring_soon: alerts.filter((r) => r.expiring_soon && !r.expired).length,
    expired: alerts.filter((r) => r.expired).length,
    threshold_days: threshold,
  },
};
