const { opportunity_id } = input_data as { opportunity_id: string };

const baseUrl = String(metaphor.secret('DYNAMICS_DATAVERSE_URL') || '').replace(/\/$/, '');
const token = metaphor.secret('DYNAMICS_TOKEN');

if (!baseUrl) {
  throw new Error('DYNAMICS_DATAVERSE_URL secret is required');
}

const select = [
  'opportunityid',
  'name',
  'estimatedvalue',
  'actualvalue',
  'statuscode',
  'statecode',
  'actualclosedate',
  'estimatedclosedate',
  '_ownerid_value',
  '_parentaccountid_value',
].join(',');

const res = await fetch(
  `${baseUrl}/api/data/v9.2/opportunities(${opportunity_id})?$select=${select}`,
  {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    },
  },
);

if (!res.ok) {
  throw new Error(`Dataverse opportunity fetch failed: ${res.status} ${await res.text()}`);
}

const data = (await res.json()) as Record<string, unknown>;

let owner_name: string | null = null;
let account_name: string | null = null;

const ownerId = data._ownerid_value ? String(data._ownerid_value) : null;
if (ownerId) {
  const ownerRes = await fetch(`${baseUrl}/api/data/v9.2/systemusers(${ownerId})?$select=fullname`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    },
  });
  if (ownerRes.ok) {
    const owner = (await ownerRes.json()) as { fullname?: string };
    owner_name = owner.fullname ?? null;
  }
}

const accountId = data._parentaccountid_value ? String(data._parentaccountid_value) : null;
if (accountId) {
  const accountRes = await fetch(`${baseUrl}/api/data/v9.2/accounts(${accountId})?$select=name`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'OData-MaxVersion': '4.0',
      'OData-Version': '4.0',
    },
  });
  if (accountRes.ok) {
    const account = (await accountRes.json()) as { name?: string };
    account_name = account.name ?? null;
  }
}

const result = {
  opportunity: {
    id: data.opportunityid || opportunity_id,
    name: data.name,
    estimated_value: data.estimatedvalue,
    actual_value: data.actualvalue,
    statuscode: data.statuscode,
    statecode: data.statecode,
    close_date: data.actualclosedate || data.estimatedclosedate,
    owner_id: ownerId,
    owner_name,
    account_id: accountId,
    account_name,
  },
};
