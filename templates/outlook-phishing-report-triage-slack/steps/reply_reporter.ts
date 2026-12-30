const { reports, verdict, decision } = input_data as {
  reports: Array<{ message_id: string; reporter_email?: string | null; subject?: string }>;
  verdict: { items?: Array<{ message_id: string; suggested_reply_to_reporter: string }> };
  decision: { approved: boolean; notes?: string; message_ids_to_reply?: string[] };
};

const itemById = new Map((verdict.items || []).map((i) => [i.message_id, i]));
const allowList = new Set((decision.message_ids_to_reply || []).filter(Boolean));

const replies: Array<Record<string, unknown>> = [];

let result: Record<string, unknown>;

if (!decision?.approved) {
  result = {
    sent: false,
    reason: 'Not approved',
    replies,
    audit: {
      decided_at: new Date().toISOString(),
      notes: decision?.notes || '',
    },
  };
} else {
  for (const report of reports || []) {
    const reporter = report.reporter_email;
    if (!reporter) {
      replies.push({ message_id: report.message_id, sent: false, reason: 'no_reporter_email' });
      continue;
    }
    if (allowList.size > 0 && !allowList.has(report.message_id)) {
      replies.push({ message_id: report.message_id, sent: false, reason: 'excluded_by_approver' });
      continue;
    }

    const draft = itemById.get(report.message_id);
    const body =
      draft?.suggested_reply_to_reporter ||
      'Thank you for reporting suspicious email. Our security team is reviewing it.';

    const sendRes = await metaphor.integration('outlook', 'messages.send', {
      to: [reporter],
      subject: `Re: ${String(report.subject || 'Phishing report').slice(0, 120)}`,
      body: `${body}\n\n- Security team`,
      contentType: 'text',
    });

    if (!sendRes.ok) {
      throw new Error(
        `Outlook reply failed for ${report.message_id}: ${sendRes.error?.message ?? 'unknown error'}`,
      );
    }

    replies.push({
      message_id: report.message_id,
      sent: true,
      to: reporter,
    });
  }

  result = {
    sent: replies.some((r) => r.sent),
    replies,
    audit: {
      decided_at: new Date().toISOString(),
      notes: decision?.notes || '',
      reply_count: replies.filter((r) => r.sent).length,
    },
  };
}