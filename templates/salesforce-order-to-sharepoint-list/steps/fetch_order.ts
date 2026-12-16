const { order_id } = input_data as { order_id: string };

const query = `
  SELECT Id, OrderNumber, Status, TotalAmount, EffectiveDate,
         Account.Name, Account.Id, Owner.Name, Owner.Email
  FROM Order
  WHERE Id = '${order_id}'
`;

const res = await metaphor.integration('salesforce', 'query', { soql: query });
if (!res.ok) {
  throw new Error(`Salesforce order query failed: ${res.error?.message ?? 'unknown error'}`);
}

const record = ((res.data as { records?: unknown[] })?.records || [])[0] as
  | Record<string, unknown>
  | undefined;

if (!record) {
  throw new Error(`Salesforce Order ${order_id} not found`);
}

const account = (record.Account as Record<string, unknown> | undefined) || {};
const owner = (record.Owner as Record<string, unknown> | undefined) || {};

const result = {
  order: {
    id: record.Id,
    order_number: record.OrderNumber,
    status: record.Status,
    amount: record.TotalAmount,
    effective_date: record.EffectiveDate,
    account_id: account.Id ?? null,
    account_name: account.Name ?? null,
    owner_name: owner.Name ?? null,
    owner_email: owner.Email ?? null,
  },
};
