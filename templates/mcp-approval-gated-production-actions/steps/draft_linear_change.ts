const { thread } = input_data as { thread: unknown };

const res = await metaphor.agent('linear-change-drafter', {
  prompt: `Slack request thread (JSON):\n${JSON.stringify(thread).slice(0, 30000)}`,
});

const result = {
  draft: {
    title: String(res?.title ?? 'Issue from Slack request').slice(0, 200),
    description: String(res?.description ?? ''),
    change_type: res?.change_type === 'update' ? 'update' : 'create',
  },
};
