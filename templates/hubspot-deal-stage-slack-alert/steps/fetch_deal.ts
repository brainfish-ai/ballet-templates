const { deal_id } = input_data as { deal_id: string };

const hubspot = await metaphor.integration('hubspot', 'get');

const deal = await hubspot.getDeal(deal_id, ['dealname', 'dealstage', 'amount', 'closedate', 'hs_lastmodifieddate', 'hubspot_owner_id']);
const ownerId = deal.properties.hubspot_owner_id;
const owner = ownerId ? await hubspot.getOwner(ownerId) : null;

const companyId = deal.associations?.companies?.results?.[0]?.id;
const company = companyId ? await hubspot.getCompany(companyId, ['name', 'domain']) : null;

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
  },
};
