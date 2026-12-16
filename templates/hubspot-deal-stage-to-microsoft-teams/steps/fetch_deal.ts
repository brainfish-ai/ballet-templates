const { deal_id } = input_data as { deal_id: string };

const dealRes = await metaphor.integration('hubspot', 'deals.get', {
  dealId: deal_id,
  properties: ['dealname', 'dealstage', 'amount', 'closedate', 'hs_lastmodifieddate', 'hubspot_owner_id'],
});

if (!dealRes.ok) {
  throw new Error(`HubSpot deal fetch failed: ${dealRes.error?.message ?? 'unknown error'}`);
}

const deal = dealRes.data as { id: string; properties: Record<string, string | null>; associations?: unknown };
const ownerId = deal.properties.hubspot_owner_id;

let owner = null as { email?: string; firstName?: string; lastName?: string } | null;
if (ownerId) {
  const ownerRes = await metaphor.integration('hubspot', 'api.get', {
    path: `/crm/v3/owners/${ownerId}`,
  });
  if (ownerRes.ok) {
    owner = ownerRes.data as { email?: string; firstName?: string; lastName?: string };
  }
}

const companyId = (deal.associations as { companies?: { results?: Array<{ id: string }> } })?.companies?.results?.[0]?.id;
let company = null as { properties: Record<string, string | null> } | null;
if (companyId) {
  const companyRes = await metaphor.integration('hubspot', 'companies.get', {
    companyId,
    properties: ['name', 'domain'],
  });
  if (companyRes.ok) {
    company = companyRes.data as { properties: Record<string, string | null> };
  }
}

const result = {
  deal: {
    id: deal_id,
    name: deal.properties.dealname,
    stage: deal.properties.dealstage,
    amount: deal.properties.amount,
    close_date: deal.properties.closedate,
    last_modified: deal.properties.hs_lastmodifieddate,
    owner_email: owner?.email,
    owner_name: owner?.firstName && owner?.lastName ? `${owner.firstName} ${owner.lastName}` : owner?.email,
    company_name: company?.properties.name,
    company_domain: company?.properties.domain,
    hubspot_url: `https://app.hubspot.com/contacts/deal/${deal_id}`,
  },
};
