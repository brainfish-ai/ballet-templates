const { submission, score } = input_data as {
  submission: Record<string, unknown>;
  score: { score: number; high_risk: boolean; signals: string[] };
};

const prompt = `Explain this HubSpot signup abuse assessment for security reviewers.

Signup JSON:
${JSON.stringify(submission).slice(0, 6000)}

Deterministic score JSON (do not change the score):
${JSON.stringify(score)}`;

const response = await metaphor.agent('abuse-score-explainer', { prompt });

const explanation = {
  text: String(response?.explanation ?? ''),
  recommended_action: String(response?.recommended_action ?? 'review'),
  explained_at: new Date().toISOString(),
};

const result = { explanation };