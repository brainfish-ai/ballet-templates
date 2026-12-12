const { order } = input_data as {
  order: {
    id: string;
    order_number?: string | null;
    status?: string | null;
    amount?: number | string | null;
    effective_date?: string | null;
    account_name?: string | null;
  };
};

const amount =
  order.amount === null || order.amount === undefined || order.amount === ''
    ? null
    : Number(order.amount);

const fields = {
  Title: String(order.order_number || order.id),
  OrderNumber: String(order.order_number || ''),
  AccountName: String(order.account_name || ''),
  Amount: Number.isFinite(amount) ? amount : null,
  Status: String(order.status || ''),
  OrderId: String(order.id),
  EffectiveDate: order.effective_date ? String(order.effective_date) : null,
};

const result = { fields };
