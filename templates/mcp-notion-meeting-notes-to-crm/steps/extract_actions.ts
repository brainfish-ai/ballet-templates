const { notes } = input_data as {
  notes: { page_id: string; title: string; markdown: string };
};

const res = await metaphor.agent('meeting-notes-extractor', {
  prompt: `Notion page ${notes.page_id}\nTitle: ${notes.title}\n\n${notes.markdown}`,
});

const actionItems = Array.isArray(res?.action_items) ? res.action_items : [];

const extracted = {
  deal_summary: String(res?.deal_summary ?? ''),
  next_step: String(res?.next_step ?? ''),
  stage: String(res?.stage ?? ''),
  amount: res?.amount == null || res?.amount === '' ? null : Number(res.amount),
  action_items: actionItems.map((item: Record<string, unknown>) => ({
    title: String(item.title ?? '').slice(0, 80),
    owner: String(item.owner ?? ''),
    due: String(item.due ?? ''),
  })),
};

const result = { extracted };
