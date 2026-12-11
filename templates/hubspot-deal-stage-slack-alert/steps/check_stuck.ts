const { deal } = input_data as { deal: Record<string, unknown> };

const lastModified = deal.last_modified ? new Date(String(deal.last_modified)) : null;
const daysInStage = lastModified ? Math.floor((Date.now() - lastModified.getTime()) / (1000 * 60 * 60 * 24)) : 0;

const stuckThresholds: Record<string, number> = {
  'qualifiedtobuy': 7,
  'presentationscheduled': 5,
  'decisionmakerboughtin': 10,
  'contractsent': 7,
  'closedwon': 999,
  'closedlost': 999,
};

const threshold = stuckThresholds[String(deal.stage)] || 14;
const is_stuck = daysInStage > threshold;

const result = { is_stuck, days_in_stage: daysInStage, threshold };
