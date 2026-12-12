const { user, job_title, department, manager_email, provision } = input_data as {
  user: {
    id: string;
    user_principal_name: string;
    display_name: string;
    mail?: string;
  };
  job_title?: string;
  department?: string;
  manager_email?: string;
  provision: {
    onedrive: { name?: string; url?: string | null };
    sharepoint: { name?: string; url?: string | null };
  };
};

const prompt = `Draft a new hire welcome note for Outlook and Microsoft Teams.

Display name: ${user.display_name}
Email: ${user.mail ?? user.user_principal_name}
Job title: ${job_title ?? 'Not provided'}
Department: ${department ?? 'Not provided'}
Manager email: ${manager_email ?? 'Not provided'}
OneDrive folder: ${provision.onedrive.name ?? 'Not provided'}
SharePoint folder: ${provision.sharepoint.name ?? 'Not provided'}`;

const response = await metaphor.agent('welcome-note-writer', { prompt });

const result = {
  welcome: {
    subject: String(response?.subject ?? `Welcome to the team, ${user.display_name}`),
    body: String(
      response?.body ??
        `Hi ${user.display_name},\n\nWelcome aboard. Your Microsoft 365 account is ready and your manager will help with first-day access.\n\nThanks,`,
    ),
    teams_intro: String(
      response?.teams_intro ??
        `Please welcome ${user.display_name}${job_title ? `, ${job_title}` : ''}${department ? ` on ${department}` : ''}.`,
    ),
  },
};
