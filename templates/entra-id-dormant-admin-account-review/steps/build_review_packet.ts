const { admins, threshold } = input_data as {
  admins: Array<{
    assignment_id: string;
    principal_id: string;
    role_name: string | null;
    display_name?: string | null;
    user_principal_name?: string | null;
    last_sign_in?: string | null;
    days_since_sign_in?: number | null;
    account_enabled?: boolean;
    dormant_reasons?: string[];
  }>;
  threshold: { stale_days: number; cutoff: string; matched: number };
};

const packet = {
  generated_at: new Date().toISOString(),
  threshold,
  admin_count: admins.length,
  admins: admins.map((admin, index) => ({
    index: index + 1,
    assignment_id: admin.assignment_id,
    principal_id: admin.principal_id,
    role_name: admin.role_name,
    display_name: admin.display_name,
    user_principal_name: admin.user_principal_name,
    account_enabled: admin.account_enabled,
    last_sign_in: admin.last_sign_in,
    days_since_sign_in: admin.days_since_sign_in,
    dormant_reasons: admin.dormant_reasons ?? [],
  })),
  summary: `${admins.length} dormant or disabled privileged assignment(s) older than ${threshold.stale_days} days (cutoff ${threshold.cutoff}).`,
};

const result = { packet };