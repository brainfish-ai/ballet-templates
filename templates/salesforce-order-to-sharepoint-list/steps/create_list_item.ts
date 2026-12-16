const { fields, order_id } = input_data as {
  fields: Record<string, unknown>;
  order_id: string;
};

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const siteId = metaphor.secret('SHAREPOINT_SITE_ID');
const listId = metaphor.secret('SHAREPOINT_LIST_ID');

const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items`;

const created = await metaphor.retry(
  async () => {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    });

    if (!res.ok) {
      throw new Error(`SharePoint list item create failed: ${res.status} ${await res.text()}`);
    }

    return (await res.json()) as { id?: string; webUrl?: string };
  },
  { maxAttempts: 3, delayMs: 500, backoff: 'exponential' },
);

const result = {
  created: true,
  list_item_id: created.id ?? null,
  web_url: created.webUrl ?? null,
  order_id,
  fields,
};
