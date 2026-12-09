const { mentions, brand_name } = input_data as {
  mentions: { brand: string; platform: string; title: string; url: string; community: string; likes: number; comments: number; views: number }[];
  brand_name: string;
};

const list = Array.isArray(mentions) ? mentions.slice(0, 60) : [];

let analysis: { sentiment: { brand: string; positive: number; neutral: number; negative: number; summary: string }[]; reply_targets: { url: string; title: string; why: string; where: string }[] } = {
  sentiment: [],
  reply_targets: [],
};

let dropped = 0;

if (list.length > 0) {
  const lines = list.map((m, i) => `${i + 1}. [${m.brand}] [${m.platform}${m.community ? ` ${m.community}` : ''}] ${m.title} | ${m.likes} likes, ${m.comments} comments${m.views ? `, ${m.views} views` : ''} | ${m.url}`);
  const res = await metaphor.agent('mention-analyst', {
    prompt: `Our brand: ${brand_name}\n\nMentions from the last week, highest engagement first:\n${lines.join('\n')}`,
  });
  // With an output schema the agent returns the object. Without one it returns { text },
  // where text is the JSON reply, so unwrap that and parse it.
  let parsed: any = res;
  const raw = typeof res === 'string' ? res : typeof res?.text === 'string' && !Array.isArray(res?.sentiment) ? res.text : null;
  if (raw !== null) {
    const match = raw.match(/\{[\s\S]*\}/);
    try {
      parsed = match ? JSON.parse(match[0]) : {};
    } catch {
      parsed = {};
    }
  }
  // The agent picks threads by line number, and the url and title come from our own list, so a
  // made-up link can never reach the digest. A url is also accepted, matched without case, trailing
  // slash or #fragment.
  const norm = (u: unknown) => String(u ?? '').trim().toLowerCase().replace(/#.*$/, '').replace(/\/+$/, '');
  const byUrl = new Map(list.map((m) => [norm(m.url), m]));
  const picked = Array.isArray(parsed?.reply_targets) ? parsed.reply_targets : [];
  const seenUrls = new Set<string>();
  const targets = picked
    .map((t: any) => {
      const n = Number(t?.n);
      const m = Number.isInteger(n) && n >= 1 && n <= list.length ? list[n - 1] : byUrl.get(norm(t?.url));
      return { m, why: String(t?.why ?? '') };
    })
    .filter((t: any) => t.m && !seenUrls.has(t.m.url) && seenUrls.add(t.m.url))
    .map((t: any) => ({ url: t.m.url, title: t.m.title, why: t.why, where: `${t.m.platform}${t.m.community ? ` ${t.m.community}` : ''}` }));
  analysis = {
    sentiment: Array.isArray(parsed?.sentiment) ? parsed.sentiment : [],
    reply_targets: targets.slice(0, 5),
  };
  dropped = picked.length - targets.length;
}

const result = { sentiment: analysis.sentiment, reply_targets: analysis.reply_targets, analysed: list.length, dropped_targets: dropped };
