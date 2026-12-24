const { deals, report_date } = input_data as {
  deals: Array<{
    id: string;
    name: string;
    amount: number;
    stage: string;
    probability: number;
  }>;
  report_date: string;
};

const stages: Record<string, { count: number; amount: number; weighted: number }> = {};

for (const deal of deals) {
  const stage = deal.stage || 'Unknown';
  if (!stages[stage]) {
    stages[stage] = { count: 0, amount: 0, weighted: 0 };
  }
  const amount = Number(deal.amount) || 0;
  const probability = Number(deal.probability) || 0;
  stages[stage].count += 1;
  stages[stage].amount += amount;
  stages[stage].weighted += amount * (probability / 100);
}

const total_count = deals.length;
const total_amount = deals.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
const weighted_pipeline = deals.reduce(
  (sum, d) => sum + (Number(d.amount) || 0) * ((Number(d.probability) || 0) / 100),
  0,
);

const metrics = {
  total_count,
  total_amount,
  weighted_pipeline,
  stages,
};

const result = {
  report_date,
  metrics,
};
