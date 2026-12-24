const { opportunities, report_date, renewal_window_days } = input_data as {
  opportunities: Array<{
    id: string;
    name: string;
    amount: number;
    stage: string;
    probability: number;
    close_date: string | null;
    account_name: string | null;
    owner_name: string | null;
    type: string | null;
  }>;
  report_date: string;
  renewal_window_days?: number | string;
};

const windowDays = Math.min(Math.max(Number(renewal_window_days) || 30, 1), 180);
const reportMs = Date.parse(`${report_date}T00:00:00Z`);
const renewalCutoff = reportMs + windowDays * 24 * 60 * 60 * 1000;

const stages: Record<string, { count: number; amount: number; weighted: number }> = {};
const slipped: Array<Record<string, unknown>> = [];
const renewals: Array<Record<string, unknown>> = [];

for (const opp of opportunities) {
  const stage = opp.stage || 'Unknown';
  if (!stages[stage]) stages[stage] = { count: 0, amount: 0, weighted: 0 };
  const amount = Number(opp.amount) || 0;
  const probability = Number(opp.probability) || 0;
  stages[stage].count += 1;
  stages[stage].amount += amount;
  stages[stage].weighted += amount * (probability / 100);

  const closeMs = opp.close_date ? Date.parse(`${opp.close_date}T00:00:00Z`) : NaN;
  const row = {
    id: opp.id,
    name: opp.name,
    amount,
    stage,
    close_date: opp.close_date,
    account_name: opp.account_name,
    owner_name: opp.owner_name,
  };

  if (Number.isFinite(closeMs) && closeMs < reportMs) {
    slipped.push(row);
  }

  const renewalType = String(opp.type || '').toLowerCase().includes('renew');
  if (Number.isFinite(closeMs) && closeMs >= reportMs && closeMs <= renewalCutoff && (renewalType || probability >= 70)) {
    renewals.push(row);
  }
}

const digest = {
  total_count: opportunities.length,
  total_amount: opportunities.reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
  weighted_pipeline: opportunities.reduce(
    (sum, o) => sum + (Number(o.amount) || 0) * ((Number(o.probability) || 0) / 100),
    0,
  ),
  stages,
  slipped_count: slipped.length,
  slipped_amount: slipped.reduce((sum, o) => sum + Number(o.amount || 0), 0),
  slipped,
  renewal_window_days: windowDays,
  renewal_count: renewals.length,
  renewal_amount: renewals.reduce((sum, o) => sum + Number(o.amount || 0), 0),
  renewals,
};

const result = { report_date, digest };
