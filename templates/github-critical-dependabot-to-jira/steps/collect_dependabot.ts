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

  const dependabotRes = await metaphor.integration('github', 'dependabot.list', {
    owner,
    repo,
    state: 'open',
    perPage: 50,
  });

  if (!dependabotRes.ok) {
    throw new Error(
      `GitHub Dependabot list failed for ${fullName}: ${dependabotRes.error?.message ?? 'unknown error'}`,
    );
  }

  const dependabot = (dependabotRes.data as { alerts?: unknown[]; items?: unknown[] })?.alerts
    || (dependabotRes.data as { items?: unknown[] })?.items
    || (Array.isArray(dependabotRes.data) ? dependabotRes.data : []);

  collected.push({
    repo: fullName,
    dependabot_open: Array.isArray(dependabot) ? dependabot.length : 0,
    dependabot_alerts: Array.isArray(dependabot) ? dependabot : [],
  });
}

const evidence = {
  source: 'github',
  collected_at: new Date().toISOString(),
  repos: collected,
  totals: {
    repos: collected.length,
    dependabot_open: collected.reduce((sum, row) => sum + Number(row.dependabot_open || 0), 0),
  },
};

const result = { evidence };