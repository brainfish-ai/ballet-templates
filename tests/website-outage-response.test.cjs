#!/usr/bin/env node
/**
 * Runs the website-outage-response steps in order with a recording mock, following __next the way Ballet does.
 * Checks the main path, SEV3, a resolved alert, a passing health check, a duplicate channel and a rejected approval.
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const esbuild = require('esbuild');
const { parse } = require('yaml');

const dir = path.join(__dirname, '..', 'templates', 'website-outage-response');
const doc = parse(fs.readFileSync(path.join(dir, 'playbook.yaml'), 'utf8'));
const steps = doc.spec.steps;

function resolveTemplate(value, ctx) {
  if (typeof value !== 'string') return value;
  const whole = value.match(/^\{\{\s*([^}]+?)\s*\}\}$/);
  const lookup = expr => expr.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
  if (whole) {
    const v = lookup(whole[1].replace(/^steps\.([^.]+)\.output/, 'steps.$1.output'));
    return v === undefined ? value : v;
  }
  return value;
}

async function runCode(step, input, metaphor) {
  const code = fs.readFileSync(path.join(dir, step.codeFile), 'utf8');
  const js = esbuild.transformSync(code, { loader: 'ts', format: 'esm', target: 'node20' }).code;
  const fn = new Function('input_data', 'metaphor', `return (async function(input_data, metaphor){ ${js}\n return typeof result === 'undefined' ? undefined : result; })(input_data, metaphor);`);
  return fn(input, metaphor);
}

function makeMetaphor(state) {
  return {
    agent: async id => {
      state.agents.push(id);
      if (id === 'outage-severity-assessor') return state.severityReply;
      return { email_subject: 'An update', email_body: 'We are sorry. We are working on it.', status_update: 'Investigating.', social_post: 'We know about a problem.' };
    },
    waitForInput: async () => state.approval,
    integration: async (app, op, params) => {
      state.calls.push({ app, op, params });
      if (app === 'slack_bot' && op === 'channels.create') {
        return state.channelTaken ? { ok: false, error: { message: 'name_taken' } } : { ok: true, data: { channel: { id: 'C_INC' } } };
      }
      if (app === 'zendesk' && op === 'tickets.list') {
        const now = new Date().toISOString();
        return { ok: true, data: { tickets: [
          { id: 1, subject: 'Checkout is down', description: '', status: 'open', tags: [], created_at: now },
          { id: 2, subject: 'Change my address', description: 'please', status: 'open', tags: [], created_at: now },
          { id: 3, subject: 'App not loading', description: '', status: 'open', tags: ['incident-x'], created_at: '2020-01-01T00:00:00Z' },
        ] } };
      }
      return { ok: true, data: {} };
    },
  };
}

async function run(name, { event, checkOutput, severityReply, approval, channelTaken, configPatch, expect }) {
  const state = { calls: [], agents: [], severityReply, approval, channelTaken };
  const metaphor = makeMetaphor(state);
  const ctx = { flow: { input: event }, steps: {}, secret: {} };
  const visited = [];
  let i = 0;
  while (i < steps.length) {
    const step = steps[i];
    visited.push(step.id);
    if (step.type === 'http') {
      if (step.id === 'check_site') {
        if (checkOutput !== undefined) ctx.steps[step.id] = { output: checkOutput };
      } else {
        ctx.steps[step.id] = { output: { id: 'SP123' } };
        state.calls.push({ app: 'http', op: step.method, params: step.url });
      }
      i += 1;
      continue;
    }
    const input = {};
    for (const [k, v] of Object.entries(step.input ?? {})) input[k] = resolveTemplate(v, ctx);
    if (step.id === 'normalise_alert') {
      // keep the edited settings in play
    }
    let out = await runCode(step, input, metaphor);
    if (step.id === 'normalise_alert' && configPatch) out = { ...out, config: { ...out.config, ...configPatch } };
    ctx.steps[step.id] = { output: out };
    const next = out && out.__next;
    if (next) {
      const idx = steps.findIndex(s => s.id === next);
      assert(idx >= 0, `${name}: unknown __next ${next}`);
      i = idx;
    } else i += 1;
  }
  expect({ visited, calls: state.calls, agents: state.agents, ctx });
  console.log(`ok   ${name}`);
}

const down = { service: 'Website', title: 'Checkout failing', status: 'triggered', message: 'Checkout returns 503', url: 'https://monitor/1' };
const sev1 = { severity: 'SEV2', affected: ['checkout', 'app'], summary: 'Checkout is failing.', reasoning: 'x' };

(async () => {
  await run('main path sends only after approval', {
    event: down, checkOutput: undefined, severityReply: sev1,
    approval: { approved: true, edited_email_body: 'Edited body' },
    configPatch: { status_page_id: 'PAGE1', customer_notify_emails: ['a@example.com', 'b@example.com'], timeline_sheet_id: 'SHEET' },
    expect: ({ visited, calls, agents, ctx }) => {
      assert.deepStrictEqual(visited, ['normalise_alert', 'check_site', 'confirm_outage', 'assess_severity', 'open_incident_channel', 'post_status_page', 'deflect_tickets', 'draft_comms', 'approve_comms', 'send_approved_comms', 'update_status_page', 'record_timeline']);
      assert.strictEqual(ctx.steps.assess_severity.output.severity, 'SEV1', 'rule floor lifts checkout to SEV1');
      assert.deepStrictEqual(agents.sort(), ['outage-comms-writer', 'outage-severity-assessor']);
      const emails = calls.filter(c => c.app === 'gmail');
      assert.strictEqual(emails.length, 2);
      assert(emails.every(e => e.params.body === 'Edited body'));
      const tickets = calls.filter(c => c.op === 'tickets.update');
      assert.deepStrictEqual(tickets.map(t => t.params.id), [1], 'only the matching, untagged, recent ticket');
      const replies = calls.filter(c => c.op === 'tickets.reply');
      assert.strictEqual(replies[0].params.public, false, 'public replies are off by default');
      assert(calls.some(c => c.app === 'google_sheets' && c.op === 'values.append'));
    },
  });

  await run('rejected approval sends nothing', {
    event: down, severityReply: sev1, approval: { approved: false, notes: 'not yet' },
    expect: ({ visited, calls }) => {
      assert(!visited.includes('send_approved_comms'));
      assert.strictEqual(calls.filter(c => c.app === 'gmail').length, 0);
      assert.strictEqual(visited[visited.length - 1], 'record_timeline');
    },
  });

  await run('no status page skips both status page steps', {
    event: down, severityReply: sev1, approval: { approved: true },
    expect: ({ visited }) => assert(!visited.includes('post_status_page') && !visited.includes('update_status_page')),
  });

  await run('SEV3 posts to alerts channel and stops', {
    event: { service: 'Docs', title: 'Docs slow', status: 'triggered', message: 'Slow responses' },
    severityReply: { severity: 'SEV3', affected: ['website'], summary: 'Slow docs.', reasoning: 'x' }, approval: { approved: true },
    expect: ({ visited, calls }) => {
      assert(!visited.includes('draft_comms') && !calls.some(c => c.op === 'channels.create'));
    },
  });

  await run('resolved alert stops after confirm', {
    event: { ...down, status: 'resolved' }, severityReply: sev1, approval: { approved: true },
    expect: ({ visited, calls }) => {
      assert.deepStrictEqual(visited, ['normalise_alert', 'check_site', 'confirm_outage', 'record_timeline']);
      assert.strictEqual(calls.filter(c => c.app === 'slack_bot').length, 0);
    },
  });

  await run('passing health check treated as flapping', {
    event: down, checkOutput: '<html>ok</html>', severityReply: sev1, approval: { approved: true },
    expect: ({ visited }) => assert(!visited.includes('assess_severity')),
  });

  await run('unresolved check literal counts as a failed check', {
    event: down, checkOutput: '{{ steps.check_site.output }}', severityReply: sev1, approval: { approved: true },
    expect: ({ visited }) => assert(visited.includes('assess_severity')),
  });

  await run('duplicate channel is reported once and stops', {
    event: down, severityReply: sev1, approval: { approved: true }, channelTaken: true,
    expect: ({ visited, calls }) => {
      assert(!visited.includes('draft_comms'));
      assert(calls.some(c => c.op === 'messages.send' && /already open/.test(c.params.text)));
    },
  });

  console.log('\nAll website-outage-response scenarios passed.');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
