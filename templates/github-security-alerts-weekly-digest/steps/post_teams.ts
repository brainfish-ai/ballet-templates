const { also_post_teams, evidence, summary, digest, week_label } = input_data as {
  also_post_teams?: boolean | string;
  evidence: { totals?: { repos?: number; dependabot_open?: number; code_scanning_open?: number } };
  summary: { critical_or_high?: number };
  digest: { headline?: string; digest?: string; priorities?: string[] };
  week_label?: string;
};

const enabled = also_post_teams === true || also_post_teams === 'true';

if (!enabled) {
  const result = { posted: false, skipped: true, reason: 'also_post_teams is false' };
  return result;
}

const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');
const teamId = metaphor.secret('TEAMS_TEAM_ID');
const channelId = metaphor.secret('TEAMS_CHANNEL_ID');

if (!token || !teamId || !channelId) {
  throw new Error('also_post_teams is true but MICROSOFT_GRAPH_TOKEN, TEAMS_TEAM_ID or TEAMS_CHANNEL_ID is missing');
}

const label = week_label || new Date().toISOString().slice(0, 10);
const priorities = (digest.priorities || []).map((item) => `<li>${item}</li>`).join('');

const html = [
  `<h2>GitHub security digest (${label})</h2>`,
  `<p>${digest.headline || ''}</p>`,
  `<p>Repos: ${evidence.totals?.repos ?? 0}<br/>Dependabot open: ${evidence.totals?.dependabot_open ?? 0}<br/>Code scanning open: ${evidence.totals?.code_scanning_open ?? 0}<br/>Critical or high: ${summary.critical_or_high ?? 0}</p>`,
  `<p>${digest.digest || ''}</p>`,
  priorities ? `<ul>${priorities}</ul>` : '',
].join('');

const res = await fetch(
  `https://graph.microsoft.com/v1.0/teams/${teamId}/channels/${channelId}/messages`,
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      body: {
        contentType: 'html',
        content: html,
      },
    }),
  },
);

if (!res.ok) {
  throw new Error(`Teams digest post failed: ${res.status} ${await res.text()}`);
}

const posted = (await res.json()) as { id?: string };

const result = {
  posted: true,
  skipped: false,
  message_id: posted.id ?? null,
};
