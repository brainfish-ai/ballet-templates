const { guests, threshold } = input_data as {
  guests: Array<{
    id?: string;
    display_name?: string | null;
    user_principal_name?: string | null;
    last_sign_in?: string | null;
    days_since_sign_in?: number | null;
  }>;
  threshold: { stale_days: number; cutoff: string; matched: number };
};

const packet = {
  generated_at: new Date().toISOString(),
  threshold,
  guest_count: guests.length,
  guests: guests.map((guest, index) => ({
    index: index + 1,
    id: guest.id,
    display_name: guest.display_name,
    user_principal_name: guest.user_principal_name,
    last_sign_in: guest.last_sign_in,
    days_since_sign_in: guest.days_since_sign_in,
  })),
  summary: `${guests.length} stale guest account(s) older than ${threshold.stale_days} days (cutoff ${threshold.cutoff}).`,
};

const result = { packet };
