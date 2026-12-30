const { github_repos, quarter_label } = input_data as {
  github_repos?: string[];
  quarter_label?: string;
};

const defaultRepos = ['acme/api', 'acme/web'];
const repos = (Array.isArray(github_repos) && github_repos.length > 0 ? github_repos : defaultRepos)
  .map((value) => String(value).trim())
  .filter(Boolean);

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

  const codeScanRes = await metaphor.integration('github', 'codeScanning.list', {
    owner,
    repo,
    state: 'open',
    perPage: 50,
  });

  if (!codeScanRes.ok) {
    throw new Error(
      `GitHub code scanning list failed for ${fullName}: ${codeScanRes.error?.message ?? 'unknown error'}`,
    );
  }

  const dependabot = (dependabotRes.data as { alerts?: unknown[]; items?: unknown[] })?.alerts
    || (dependabotRes.data as { items?: unknown[] })?.items
    || (Array.isArray(dependabotRes.data) ? dependabotRes.data : []);

  const codeScanning = (codeScanRes.data as { alerts?: unknown[]; items?: unknown[] })?.alerts
    || (codeScanRes.data as { items?: unknown[] })?.items
    || (Array.isArray(codeScanRes.data) ? codeScanRes.data : []);

  collected.push({
    repo: fullName,
    dependabot_open: Array.isArray(dependabot) ? dependabot.length : 0,
    code_scanning_open: Array.isArray(codeScanning) ? codeScanning.length : 0,
    dependabot_sample: Array.isArray(dependabot) ? dependabot.slice(0, 5) : [],
    code_scanning_sample: Array.isArray(codeScanning) ? codeScanning.slice(0, 5) : [],
  });
}

const evidence = {
  source: 'github',
  framework: 'iso-27001',
  annex_a_themes: ['A.8.8', 'A.12.6'],
  quarter_label: quarter_label || new Date().toISOString().slice(0, 7),
  collected_at: new Date().toISOString(),
  repos: collected,
  totals: {
    repos: collected.length,
    dependabot_open: collected.reduce((sum, row) => sum + Number(row.dependabot_open || 0), 0),
    code_scanning_open: collected.reduce((sum, row) => sum + Number(row.code_scanning_open || 0), 0),
  },
};

const result = { evidence };