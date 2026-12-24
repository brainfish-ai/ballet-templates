const {
  ticket,
  classification,
  charge_id,
  payment_intent_id,
  salesforce_account_id,
} = input_data as {
  ticket: { requester_email: string; requester_name: string };
  classification: { intent: string };
  charge_id?: string;
  payment_intent_id?: string;
  salesforce_account_id?: string;
};

const soqlEscape = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const unresolved = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '' || String(value).includes('{{');

function stripeRows(res: { data?: unknown }): Array<Record<string, unknown>> {
  const data = res.data as Record<string, unknown> | undefined;
  if (Array.isArray(data?.data)) return data.data as Array<Record<string, unknown>>;
  const nested = data?.data as Record<string, unknown> | undefined;
  if (Array.isArray(nested?.data)) return nested.data as Array<Record<string, unknown>>;
  return [];
}

function stripeObject(res: { data?: unknown }): Record<string, unknown> {
  const data = res.data as Record<string, unknown> | undefined;
  if (data && typeof data === 'object' && typeof data.id === 'string') return data;
  const nested = data?.data as Record<string, unknown> | undefined;
  if (nested && typeof nested.id === 'string') return nested;
  return (data ?? {}) as Record<string, unknown>;
}

let customer: Record<string, unknown> | null = null;
const email = String(ticket.requester_email || '').trim();

if (email) {
  const search = await metaphor.integration('stripe', 'customers.search', {
    query: `email:'${email.replace(/'/g, "\\'")}'`,
    limit: 1,
  });
  if (search.ok) {
    customer = stripeRows(search)[0] ?? null;
  }
  if (!customer) {
    const listed = await metaphor.integration('stripe', 'customers.list', { email, limit: 1 });
    if (listed.ok) customer = stripeRows(listed)[0] ?? null;
  }
}

let charges: Array<Record<string, unknown>> = [];
if (customer?.id) {
  const chargesRes = await metaphor.integration('stripe', 'api.get', {
    path: '/charges',
    query: { customer: String(customer.id), limit: 10 },
  });
  if (chargesRes.ok) charges = stripeRows(chargesRes);
}

let selectedCharge: Record<string, unknown> | null = null;
if (!unresolved(charge_id)) {
  const chargeRes = await metaphor.integration('stripe', 'api.get', { path: `/charges/${String(charge_id)}` });
  if (!chargeRes.ok) {
    throw new Error(`Stripe charge ${charge_id} could not be loaded: ${chargeRes.error?.message ?? 'unknown error'}`);
  }
  selectedCharge = stripeObject(chargeRes);
} else {
  selectedCharge =
    charges.find((c) => c.status === 'succeeded' && c.refunded !== true && Number(c.amount) > Number(c.amount_refunded ?? 0)) ??
    null;
}

const remaining = selectedCharge
  ? Math.max(Number(selectedCharge.amount ?? 0) - Number(selectedCharge.amount_refunded ?? 0), 0)
  : 0;

let account: Record<string, unknown> | null = null;
let contact: Record<string, unknown> | null = null;
let openCase: Record<string, unknown> | null = null;
let opportunity: Record<string, unknown> | null = null;

if (!unresolved(salesforce_account_id)) {
  const accRes = await metaphor.integration('salesforce', 'query', {
    soql: `SELECT Id, Name, Website FROM Account WHERE Id = '${soqlEscape(String(salesforce_account_id))}' LIMIT 1`,
  });
  if (accRes.ok) account = ((accRes.data as { records?: unknown[] })?.records || [])[0] as Record<string, unknown> | undefined ?? null;
}

if (!account && email) {
  const contactRes = await metaphor.integration('salesforce', 'query', {
    soql: `SELECT Id, Name, Email, AccountId, Account.Name FROM Contact WHERE Email = '${soqlEscape(email)}' LIMIT 1`,
  });
  if (contactRes.ok) {
    contact = ((contactRes.data as { records?: unknown[] })?.records || [])[0] as Record<string, unknown> | undefined ?? null;
    const accountId = contact?.AccountId ? String(contact.AccountId) : '';
    if (accountId) {
      account = {
        Id: accountId,
        Name: ((contact?.Account as Record<string, unknown> | undefined) || {}).Name ?? null,
      };
    }
  }
}

if (account?.Id) {
  const caseRes = await metaphor.integration('salesforce', 'query', {
    soql: `SELECT Id, CaseNumber, Subject, Status FROM Case WHERE AccountId = '${soqlEscape(String(account.Id))}' AND IsClosed = false ORDER BY LastModifiedDate DESC LIMIT 1`,
  });
  if (caseRes.ok) openCase = ((caseRes.data as { records?: unknown[] })?.records || [])[0] as Record<string, unknown> | undefined ?? null;

  const oppRes = await metaphor.integration('salesforce', 'query', {
    soql: `SELECT Id, Name, StageName, Amount FROM Opportunity WHERE AccountId = '${soqlEscape(String(account.Id))}' AND IsClosed = false ORDER BY Amount DESC NULLS LAST LIMIT 1`,
  });
  if (oppRes.ok) opportunity = ((oppRes.data as { records?: unknown[] })?.records || [])[0] as Record<string, unknown> | undefined ?? null;
}

const result = {
  billing: {
    customer_id: customer?.id ? String(customer.id) : null,
    customer_email: customer?.email ? String(customer.email) : email || null,
    customer_name: customer?.name ? String(customer.name) : ticket.requester_name || null,
    charge_id: selectedCharge?.id ? String(selectedCharge.id) : null,
    payment_intent_id: !unresolved(payment_intent_id)
      ? String(payment_intent_id)
      : selectedCharge?.payment_intent
        ? String(selectedCharge.payment_intent)
        : null,
    charge_amount: selectedCharge ? Number(selectedCharge.amount ?? 0) : 0,
    amount_refunded: selectedCharge ? Number(selectedCharge.amount_refunded ?? 0) : 0,
    remaining_refundable: remaining,
    currency: selectedCharge?.currency ? String(selectedCharge.currency).toUpperCase() : null,
    charge_status: selectedCharge?.status ? String(selectedCharge.status) : null,
    recent_charges: charges.slice(0, 5).map((c) => ({
      id: c.id,
      amount: c.amount,
      amount_refunded: c.amount_refunded,
      status: c.status,
      refunded: c.refunded,
      currency: c.currency,
    })),
    intent: classification.intent,
  },
  crm: {
    account_id: account?.Id ? String(account.Id) : null,
    account_name: account?.Name ? String(account.Name) : null,
    contact_id: contact?.Id ? String(contact.Id) : null,
    case_id: openCase?.Id ? String(openCase.Id) : null,
    case_number: openCase?.CaseNumber ? String(openCase.CaseNumber) : null,
    opportunity_id: opportunity?.Id ? String(opportunity.Id) : null,
    opportunity_name: opportunity?.Name ? String(opportunity.Name) : null,
  },
};
