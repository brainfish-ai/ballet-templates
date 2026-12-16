const { opportunity } = input_data as {
  opportunity: {
    region?: string | null;
    owner_email?: string | null;
    account_country?: string | null;
  };
};

// Deterministic region and owner maps. Replace channel IDs with your Microsoft Teams channels.
const regionChannels: Record<string, string> = {
  US: 'CHANNEL_ID_US_SALES',
  'United States': 'CHANNEL_ID_US_SALES',
  EMEA: 'CHANNEL_ID_EMEA_SALES',
  APAC: 'CHANNEL_ID_APAC_SALES',
  UK: 'CHANNEL_ID_EMEA_SALES',
};

const ownerChannels: Record<string, string> = {
  // 'jane.doe@example.com': 'CHANNEL_ID_ENTERPRISE',
};

const defaultChannelId = metaphor.secret('TEAMS_CHANNEL_ID');
const regionKey = String(opportunity.region || opportunity.account_country || '').trim();
const ownerEmail = String(opportunity.owner_email || '').trim().toLowerCase();

let channel_id = defaultChannelId;
let matched_by: 'owner' | 'region' | 'default' = 'default';

if (ownerEmail && ownerChannels[ownerEmail]) {
  channel_id = ownerChannels[ownerEmail];
  matched_by = 'owner';
} else if (regionKey && regionChannels[regionKey]) {
  channel_id = regionChannels[regionKey];
  matched_by = 'region';
}

const result = {
  routing: {
    channel_id,
    matched_by,
    region_key: regionKey || null,
    owner_email: ownerEmail || null,
    used_default: matched_by === 'default',
  },
};
