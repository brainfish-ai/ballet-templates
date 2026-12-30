# Gmail phishing report triage to Slack

Pull Gmail phishing reports, score headers and URLs in code, AI drafts triage, Slack alert, waitForInput, then reply to reporters via Gmail.

[![Import to Ballet](../../assets/import-to-ballet.svg)](https://app.ballet.dev/import?repo=brainfish-ai/ballet-templates&path=templates/gmail-phishing-report-triage-slack&ref=main)

| | |
|---|---|
| Category | Security |
| Difficulty | intermediate |
| Trigger | Manual run (attach a mailbox schedule in Studio) |
| Steps | 6 |

## What it does

1. **fetch_reports** (code): Pull recent phishing report messages from Gmail.
2. **score_indicators** (code): Score headers and URLs deterministically without logging secrets.
3. **draft_verdict** (code): AI drafts a triage verdict from scored reports only.
4. **post_slack_alert** (code): Post a Slack alert with scores and the draft verdict for security review.
5. **approve_reply** (code): Wait for security approval before emailing reporters.
6. **reply_reporter** (code): Send approved Gmail replies to reporters and record the audit trail.

## What you need

No secrets required.

Integrations: `gmail`, `slack_bot`

Agents (created for you on import; edit them in Studio):

- `phishing-triage-analyst`: Drafts triage verdicts and reporter reply text from scored phishing indicators only.

## Setup

1. Connect the Gmail and Slack Bot integrations in Ballet once.
2. Invite the Slack bot to your security channel.
3. Set search_query to match how employees report phishing in Gmail.
4. Run with slack_channel and review the Slack alert plus Studio approval step.
5. Confirm Gmail replies and the run audit log after approval.

## Simplifications

- Indicator scoring is deterministic code so auditors can replay the same logic.
- Do not paste live credentials or message bodies with secrets into Slack.
- Approval uses metaphor.waitForInput. Do not add sleep loops or polling hacks.
- Pair with outlook-phishing-report-triage-slack if reports land in multiple mailboxes.

## Files

- `playbook.yaml`: the playbook definition (`metaphor.run/v1`)
- `steps/`: code for each code step
- `agents/`: agent definitions imported alongside the automation
- `template.json`: catalog metadata

Imported automations arrive unpublished with triggers off. Read the step code, add your secrets, then publish.

Template gmail-phishing-report-triage-slack is MIT licensed.
