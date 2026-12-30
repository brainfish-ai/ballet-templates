const { github_repos } = input_data as { github_repos?: string[] };

const repos = (Array.isArray(github_repos) ? github_repos : [])
  .map((value) => String(value).trim())
  .filter(Boolean);

if (repos.length === 0) {
  throw new Error('github_repos must include at least one owner/repo');
}

const collected: Array<Record<string, unknown>> = [];

for (const fullName of repos) {
  const [owner, repo] = fullName.split('/');
  if (!owner || !repo) {
    throw new Error(`github_repos entries must be owner/repo, got: ${fullName}`);
  }

  const path = `/repos/${owner}/${repo}/secret-scanning/alerts?state=open&per_page=50`;
  const apiRes = await metaphor.integration('github', 'api.get', { path });

  if (!apiRes.ok) {
    throw new Error(
      `GitHub secret scanning list failed for ${fullName}: ${apiRes.error?.message ?? 'unknown error'}`,
    );
  }

  const alerts = Array.isArray(apiRes.data)
    ? apiRes.data
    : Array.isArray((apiRes.data as { items?: unknown[] })?.items)
      ? (apiRes.data as { items: unknown[] }).items
      : [];

  const sanitized = (alerts as Array<Record<string, unknown>>).map((alert) => ({
    number: alert.number ?? null,
    state: alert.state ?? null,
    secret_type: alert.secret_type ?? alert.secret_type_display_name ?? 'unknown',
    secret_type_display_name: alert.secret_type_display_name ?? null,
    html_url: alert.html_url ?? null,
    created_at: alert.created_at ?? null,
    updated_at: alert.updated_at ?? null,
    resolution: alert.resolution ?? null,
    resolved_at: alert.resolved_at ?? null,
    location: alert.location
      ? {
          type: (alert.location as Record<string, unknown>).type ?? null,
          path: (alert.location as Record<string, unknown>).path ?? null,
          start_line: (alert.location as Record<string, unknown>).start_line ?? null,
          end_line: (alert.location as Record<string, unknown>).end_line ?? null,
        }
      : null,
  }));

  collected.push({
    repo: fullName,
    open_count: sanitized.length,
    alerts: sanitized,
  });
}

const evidence = {
  source: 'github_secret_scanning',
  collected_at: new Date().toISOString(),
  repos: collected,
  totals: {
    repos: collected.length,
    open_alerts: collected.reduce((sum, row) => sum + Number(row.open_count || 0), 0),
  },
};

const result = { evidence };