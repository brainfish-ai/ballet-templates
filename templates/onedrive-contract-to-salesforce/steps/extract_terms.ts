const { file_content } = input_data as { file_content: string };

const context = `Extract key contract terms from this signed contract:

${file_content.substring(0, 5000)}

Extract:
- start_date: Contract start date (YYYY-MM-DD format)
- end_date: Contract end date (YYYY-MM-DD format)
- contract_value: Total contract value (number only, no currency symbol)
- renewal_terms: Renewal terms (brief summary)`;

const agent = await metaphor.agent('contract-extractor');
const response = await agent.run({ prompt: context });

const result = { terms: response };
