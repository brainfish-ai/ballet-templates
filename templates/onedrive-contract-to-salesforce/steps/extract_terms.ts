const { file } = input_data as { file: Record<string, unknown> };

const context = `Extract key contract terms from this document:

File name: ${file.name}
Content: ${file.content}

Extract:
- contract_value: Total contract value as a number (or null)
- start_date: Start date in YYYY-MM-DD format (or null)
- end_date: End date in YYYY-MM-DD format (or null)
- payment_terms: Payment terms description (e.g. "Net 30", "Annual prepay")
- renewal_terms: Auto-renewal clause summary (or null if not present)
- key_clauses: Array of important clauses (e.g. ["Termination", "Liability cap", "Data ownership"])`;

const response = await metaphor.agent('contract-extractor', { prompt: context });

const result = { terms: response };
