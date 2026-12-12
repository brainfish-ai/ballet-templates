const { opportunities, report_date } = input_data as {
  opportunities: Array<{
    id: string;
    name: string;
    amount: number;
    stage: string;
    probability: number;
  }>;
  report_date: string;
};

const stages: Record<string, { count: number; amount: number; weighted: number }> = {};

for (const opp of opportunities) {
  const stage = opp.stage || 'Unknown';
  if (!stages[stage]) {
    stages[stage] = { count: 0, amount: 0, weighted: 0 };
  }
  const amount = Number(opp.amount) || 0;
  const probability = Number(opp.probability) || 0;
  stages[stage].count += 1;
  stages[stage].amount += amount;
  stages[stage].weighted += amount * (probability / 100);
}

const total_count = opportunities.length;
const total_amount = opportunities.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
const weighted_pipeline = opportunities.reduce(
  (sum, o) => sum + (Number(o.amount) || 0) * ((Number(o.probability) || 0) / 100),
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
