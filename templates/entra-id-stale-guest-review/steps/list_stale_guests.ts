const { stale_days, max_guests } = input_data as {
  stale_days?: number;
  max_guests?: number;
};

const days = typeof stale_days === 'number' && stale_days > 0 ? stale_days : 90;
const limit = typeof max_guests === 'number' && max_guests > 0 ? Math.min(max_guests, 200) : 50;
const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const token = metaphor.secret('MICROSOFT_GRAPH_TOKEN');

const url =
  'https://graph.microsoft.com/v1.0/users?$filter=userType eq \'Guest\'&$select=id,displayName,mail,userPrincipalName,createdDateTime,signInActivity&$top=999';

const res = await fetch(url, {
  headers: {
    Authorization: `Bearer ${token}`,
    ConsistencyLevel: 'eventual',
  },
});

if (!res.ok) {
  throw new Error(`List guests failed: ${res.status} ${await res.text()}`);
}

const body = (await res.json()) as {
  value?: Array<{
    id?: string;
    displayName?: string;
    mail?: string;
    userPrincipalName?: string;
    createdDateTime?: string;
    signInActivity?: { lastSignInDateTime?: string | null };
  }>;
};

const guests = (body.value || [])
  .map((guest) => {
    const lastSignIn = guest.signInActivity?.lastSignInDateTime || null;
    const last = lastSignIn ? new Date(lastSignIn) : null;
    const stale = !last || last < cutoff;
    return {
      id: guest.id,
      display_name: guest.displayName ?? null,
      mail: guest.mail ?? null,
      user_principal_name: guest.userPrincipalName ?? null,
      created_at: guest.createdDateTime ?? null,
      last_sign_in: lastSignIn,
      stale,
      days_since_sign_in: last
        ? Math.floor((Date.now() - last.getTime()) / (24 * 60 * 60 * 1000))
        : null,
    };
  })
  .filter((guest) => guest.stale)
  .slice(0, limit);

const result = {
  guests,
  threshold: {
    stale_days: days,
    cutoff: cutoff.toISOString(),
    max_guests: limit,
    matched: guests.length,
  },
};
