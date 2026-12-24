const { metrics, report_date } = input_data as {
  metrics: {
    total_count: number;
    total_amount: number;
    weighted_pipeline: number;
    stages: Record<string, { count: number; amount: number; weighted: number }>;
  };
  report_date: string;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const workbookId = metaphor.secret('EXCEL_WORKBOOK_ID');
const sheet = metaphor.secret('EXCEL_WORKSHEET_NAME');

const stageNames = Object.keys(metrics.stages).sort();
const values: Array<Array<string | number>> = [
  ['Report Date', 'Metric', 'Count', 'Amount', 'Weighted'],
  [report_date, 'Total Pipeline', metrics.total_count, metrics.total_amount, metrics.weighted_pipeline],
];

for (const stage of stageNames) {
  const row = metrics.stages[stage];
  values.push([report_date, stage, row.count, row.amount, row.weighted]);
}

const endRow = values.length;
const address = `A1:E${endRow}`;
const url = `https://graph.microsoft.com/v1.0/me/drive/items/${workbookId}/workbook/worksheets('${sheet}')/range(address='${address}')`;

const res = await fetch(url, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ values }),
});

if (!res.ok) {
  throw new Error(`Excel range write failed: ${res.status} ${await res.text()}`);
}

const result = {
  written: true,
  workbook_id: workbookId,
  worksheet: sheet,
  address,
  rows: values.length,
};
