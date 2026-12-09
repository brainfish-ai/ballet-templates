const { incident, config, check_url_result } = input_data as {
  incident: { resolved: boolean; id: string };
  config: { check_url: string };
  check_url_result: unknown;
};

const at = new Date().toISOString();
let confirmed = true;
let reason = 'Health check failed or timed out, so the site is treated as down.';

if (incident.resolved) {
  confirmed = false;
  reason = 'The alert says the problem is resolved, so nothing to do.';
} else if (!config.check_url) {
  reason = 'No health check URL set, so the alert is trusted as it is.';
} else if (
  check_url_result !== null &&
  check_url_result !== undefined &&
  check_url_result !== '' &&
  !(typeof check_url_result === 'string' && check_url_result.startsWith('{{'))
) {
  // A passing check leaves output behind. A failed check (continueOnError) leaves nothing, and the unresolved
  // template literal also counts as nothing.
  confirmed = false;
  reason = 'The health check passed, so this looks like a flapping alert.';
}

const result: { at: string; confirmed: boolean; reason: string; __next?: string } = { at, confirmed, reason };
if (!confirmed) result.__next = 'record_timeline';
