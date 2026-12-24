const { report_date } = input_data as { report_date?: string };

const resolvedDate = report_date && String(report_date).trim()
  ? String(report_date).trim()
  : new Date().toISOString().slice(0, 10);

const properties = [
  'dealname',
  'amount',
  'dealstage',
  'closedate',
  'pipeline',
  'hubspot_owner_id',
  'hs_deal_stage_probability',
  'hs_is_closed',
];

const mapDeal = (d: Record<string, unknown>) => {
  const props = (d.properties as Record<string, unknown> | undefined) || {};
  return {
    id: d.id,
    name: props.dealname ?? d.dealname ?? null,
    amount: Number(props.amount ?? d.amount ?? 0) || 0,
    stage: String(props.dealstage ?? d.dealstage ?? 'Unknown'),
    probability: Number(props.hs_deal_stage_probability ?? 0) || 0,
    close_date: props.closedate ?? null,
    pipeline: props.pipeline ?? null,
    owner_id: props.hubspot_owner_id ?? null,
    is_closed: String(props.hs_is_closed ?? '').toLowerCase() === 'true',
  };
};

let rawDeals: Array<Record<string, unknown>> = [];
let source = 'deals.search';

const searchOnce = async (after?: string) =>
  await metaphor.integration('hubspot', 'deals.search', {
    filterGroups: [
      {
        filters: [{ propertyName: 'hs_is_closed', operator: 'EQ', value: 'false' }],
      },
    ],
    properties,
    limit: 100,
    ...(after ? { after } : {}),
  });

const firstSearch = await searchOnce();
if (firstSearch.ok) {
  rawDeals = ((firstSearch.data as { results?: Array<Record<string, unknown>> })?.results || []) as Array<
    Record<string, unknown>
  >;
  let after = (firstSearch.data as { paging?: { next?: { after?: string } } })?.paging?.next?.after;
  while (after) {
    const next = await searchOnce(String(after));
    if (!next.ok) break;
    rawDeals = rawDeals.concat(
      ((next.data as { results?: Array<Record<string, unknown>> })?.results || []) as Array<Record<string, unknown>>,
    );
    after = (next.data as { paging?: { next?: { after?: string } } })?.paging?.next?.after;
  }
} else {
  source = 'deals.list';
  const listed = await metaphor.integration('hubspot', 'deals.list', {
    limit: 100,
    properties,
  });
  if (!listed.ok) {
    throw new Error(
      `HubSpot pipeline fetch failed: ${firstSearch.error?.message ?? listed.error?.message ?? 'unknown error'}`,
    );
  }
  rawDeals = ((listed.data as { results?: Array<Record<string, unknown>> })?.results || []) as Array<
    Record<string, unknown>
  >;
}

const deals = rawDeals.map(mapDeal).filter((deal) => !deal.is_closed);

const result = {
  report_date: resolvedDate,
  deals,
  count: deals.length,
  source,
};
