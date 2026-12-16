/**
 * Mock metaphor object for testing Ballet templates
 */

const mockMetaphor = {
  /**
   * Mock integration call
   * Returns realistic response shapes for various integrations
   */
  integration: async (integrationId, action, params) => {
    // HubSpot mocks
    if (integrationId === 'hubspot') {
      if (action === 'contacts.search') {
        return {
          ok: true,
          data: {
            results: [
              {
                id: '12345',
                properties: {
                  email: params.filterGroups?.[0]?.filters?.[0]?.value || 'test@example.com',
                  firstname: 'Test',
                  lastname: 'User',
                  hubspot_owner_id: '67890',
                  hs_latest_source: 'Direct traffic',
                  notes_last_updated: 'Recent activity',
                },
              },
            ],
          },
        };
      }
      if (action === 'contacts.get') {
        return {
          ok: true,
          data: {
            id: params.contactId,
            properties: {
              email: 'test@example.com',
              firstname: 'Test',
              lastname: 'User',
              hubspot_owner_id: '67890',
              hs_latest_source: 'Direct traffic',
            },
            associations: {
              companies: {
                results: [{ id: 'comp123' }],
              },
            },
          },
        };
      }
      if (action === 'contacts.update') {
        return { ok: true, data: { id: params.contactId } };
      }
      if (action === 'api.get') {
        return {
          ok: true,
          data: {
            data: {
              email: 'owner@example.com',
            },
          },
        };
      }
      if (action === 'deals.get') {
        return {
          ok: true,
          data: {
            properties: {
              dealname: 'Test Deal',
              amount: 100000,
              closedate: '2024-01-01',
              hubspot_owner_id: '67890',
              hs_priority: 'high',
            },
            associations: {
              contacts: { results: [] },
              companies: { results: [] },
            },
          },
        };
      }
      if (action === 'deals.search') {
        return {
          ok: true,
          data: {
            results: [
              {
                id: 'deal123',
                properties: {
                  dealname: 'Test Deal',
                  amount: '50000',
                  dealstage: 'proposal',
                  closedate: '2024-12-31',
                  pipeline: 'default',
                  hubspot_owner_id: '67890',
                },
              },
            ],
            paging: {},
          },
        };
      }
    }

    // Slack mocks
    if (integrationId === 'slack_bot') {
      if (action === 'messages.send') {
        return {
          ok: true,
          data: {
            ts: '1234567890.123456',
            channel: params.channel,
          },
        };
      }
      if (action === 'users.findByEmail') {
        return {
          ok: true,
          data: {
            user: {
              id: 'U123456',
              name: 'Test User',
            },
          },
        };
      }
      if (action === 'channels.create') {
        return {
          ok: true,
          data: {
            channel: {
              id: 'C123456',
              name: params.name,
            },
          },
        };
      }
      if (action === 'channels.invite') {
        return { ok: true, data: {} };
      }
    }

    // Stripe mocks
    if (integrationId === 'stripe') {
      if (action === 'customers.get') {
        return {
          ok: true,
          data: {
            id: params.customerId,
            email: 'customer@example.com',
            name: 'Test Customer',
          },
        };
      }
      if (action === 'invoices.get') {
        return {
          ok: true,
          data: {
            id: params.invoiceId,
            customer: 'cus_123',
            amount_due: 5000,
            currency: 'usd',
            attempt_count: 1,
            hosted_invoice_url: 'https://invoice.stripe.com/i/123',
            payments: [{ id: 'pi_123' }],
          },
        };
      }
      if (action === 'paymentIntents.get') {
        return {
          ok: true,
          data: {
            id: params.paymentIntentId,
            last_payment_error: {
              code: 'card_declined',
              message: 'Your card was declined',
            },
          },
        };
      }
    }

    // Zendesk mocks
    if (integrationId === 'zendesk') {
      if (action === 'tickets.get') {
        return {
          ok: true,
          data: {
            ticket: {
              id: params.id,
              subject: 'Test Ticket',
              description: 'Test description',
              status: 'open',
              priority: 'normal',
              url: 'https://test.zendesk.com/api/v2/tickets/123',
            },
          },
        };
      }
      if (action === 'tickets.update') {
        return { ok: true, data: {} };
      }
      if (action === 'tickets.reply') {
        return { ok: true, data: {} };
      }
    }

    // Freshdesk mocks
    if (integrationId === 'freshdesk') {
      if (action === 'tickets.list') {
        return {
          ok: true,
          data: {
            tickets: [
              {
                id: 1,
                subject: 'Test Ticket',
                due_by: new Date(Date.now() + 3600000).toISOString(),
                responder_id: 123,
                priority: 3,
              },
            ],
          },
        };
      }
    }

    // Google Sheets mocks
    if (integrationId === 'google_sheets') {
      if (action === 'values.get') {
        return {
          ok: true,
          data: {
            values: [
              ['Date', 'Count', 'Value'],
              ['2024-01-01', '10', '50000'],
            ],
          },
        };
      }
      if (action === 'values.append') {
        return { ok: true, data: {} };
      }
    }

    // Google Drive mocks
    if (integrationId === 'google_drive') {
      if (action === 'files.create_text') {
        return {
          ok: true,
          data: {
            id: 'doc123',
            name: params.name,
            webViewLink: 'https://docs.google.com/document/d/doc123',
          },
        };
      }
    }

    // Gmail mocks
    if (integrationId === 'gmail') {
      if (action === 'messages.send') {
        return {
          ok: true,
          data: {
            id: 'msg123',
            threadId: 'thread123',
          },
        };
      }
    }

    // Salesforce mocks
    if (integrationId === 'salesforce') {
      if (action === 'query') {
        return {
          ok: true,
          data: {
            records: [
              {
                Id: '006xx000001',
                Name: 'Acme Enterprise',
                Amount: 50000,
                StageName: 'Closed Won',
                CloseDate: '2026-12-15',
                Account: { Name: 'Acme Corp', Industry: 'Technology', BillingCountry: 'US', AnnualRevenue: 25000000, NumberOfEmployees: 250 },
                Owner: { Name: 'Jane Doe', Email: 'jane@example.com' },
                CaseNumber: '00012345',
                Subject: 'API timeout on checkout',
                Description: 'Customers see 504 errors',
                Priority: 'High',
                Status: 'Escalated',
                OrderNumber: 'ORD-1001',
                TotalAmount: 12000,
              },
            ],
          },
        };
      }
      if (action === 'update' || action === 'create') {
        return { ok: true, data: { id: params.id || '001xx000001' } };
      }
    }

    // Outlook mocks
    if (integrationId === 'outlook') {
      return {
        ok: true,
        data: {
          id: 'outlook-msg-1',
          webLink: 'https://outlook.office.com/mail/drafts',
        },
      };
    }

    // OneDrive mocks
    if (integrationId === 'onedrive') {
      return {
        ok: true,
        data: {
          id: 'onedrive-file-1',
          name: params.name || 'file',
          webUrl: 'https://onedrive.live.com',
        },
      };
    }

    // Default fallback
    return { ok: true, data: {} };
  },

  /**
   * Mock secret lookup
   */
  secret: (name) => {
    const secrets = {
      MICROSOFT_GRAPH_TOKEN: 'mock-graph-token',
      TEAMS_TEAM_ID: 'mock-team-id',
      TEAMS_CHANNEL_ID: 'mock-channel-id',
      SHAREPOINT_SITE_ID: 'mock-site-id',
      SHAREPOINT_LIST_ID: 'mock-list-id',
      EXCEL_WORKBOOK_ID: 'mock-workbook-id',
      EXCEL_WORKSHEET_NAME: 'Pipeline',
      DYNAMICS_DATAVERSE_URL: 'https://example.crm.dynamics.com',
      DYNAMICS_TOKEN: 'mock-dynamics-token',
      JIRA_BASE_URL: 'https://example.atlassian.net',
      JIRA_EMAIL: 'bot@example.com',
      JIRA_API_TOKEN: 'mock-jira-token',
      CLOUD_EVIDENCE_API_URL: 'https://evidence.example.com/v1/controls',
      CLOUD_EVIDENCE_API_TOKEN: 'mock-evidence-token',
    };
    return secrets[name] || `mock-${name.toLowerCase()}`;
  },

  /**
   * Mock waitForInput - always approves
   */
  waitForInput: async (options) => {
    return {
      approved: true,
      opportunity_id: '006xx000001',
      decision: 'approve',
      notes: 'Approved in test',
    };
  },

  /**
   * Mock MCP tool call
   */
  mcp: async (server, tool, params) => {
    return {
      ok: true,
      data: {
        server,
        tool,
        params,
        result: 'Mock MCP response',
      },
    };
  },

  /**
   * Mock agent - returns appropriate responses based on agent name
   */
  agent: async (name, options) => {
    if (name === 'churn-classifier') {
      return {
        category: 'price',
        summary: 'Customer cancelled due to pricing concerns',
      };
    }
    if (name === 'ticket-summarizer') {
      return {
        summary: 'Customer is unhappy with response time',
        suggested_action: 'Follow up within 24 hours',
      };
    }
    if (name === 'ticket-classifier') {
      return {
        priority: 'high',
        tags: ['billing', 'urgent'],
      };
    }
    if (name === 'pipeline-commentator') {
      return {
        commentary: 'Pipeline is up 15% from last week with strong growth in proposal stage',
      };
    }
    if (name === 'digest-writer') {
      return {
        digest: 'Daily activity summary shows 25 new records with no major issues',
      };
    }
    if (name === 'lead-scorer') {
      return {
        score: 8,
        reason: 'Enterprise company with clear use case',
      };
    }
    if (name === 'cs-handoff-writer' || name === 'handoff-brief-writer') {
      return {
        summary: 'Account handoff summary with key stakeholders and success criteria',
      };
    }
    if (name === 'dunning-email-writer') {
      return {
        email_body: 'Dear customer, your payment failed. Please update your payment method.',
      };
    }
    if (name === 'next-step-writer') {
      return { next_step: 'Book a technical deep-dive with the champion this week.' };
    }
    if (name === 'opportunity-summarizer') {
      return { summary: 'Enterprise expansion with strong champion support in the US West region.' };
    }
    if (name === 'intent-tagger') {
      return { intent: 'demo_request', confidence: 'high' };
    }
    if (name === 'review-summary-writer') {
      return { summary: 'Contract PDF looks complete; legal terms match the approved template.' };
    }
    if (name === 'pipeline-narrative-writer' || name === 'pipeline-commentator') {
      return { commentary: 'Pipeline is up from last week with strength in proposal stage.', narrative: 'Pipeline is up from last week with strength in proposal stage.' };
    }
    if (name === 'follow-up-drafter') {
      return { subject: 'Great speaking today', body: 'Thanks for the meeting. Next step is a sandbox trial.' };
    }
    if (name === 'case-classifier' || name === 'ticket-bug-classifier') {
      return { classification: 'bug', reason: 'Reproducible product defect with error logs attached.' };
    }
    if (name === 'welcome-note-writer') {
      return { subject: 'Welcome to the team', body: 'Your laptop, Teams access and SharePoint sites are ready.' };
    }
    if (name === 'offboard-summary-writer') {
      return { summary: 'Access revoked for departing user; mailbox retained for 30 days.' };
    }
    if (name === 'control-summary-writer') {
      return { summary: 'Access control evidence collected from GitHub and cloud providers for the quarter.' };
    }
    if (name === 'incident-brief-writer') {
      return { brief: 'Checkout latency spike correlates with elevated error rate on api-gateway.' };
    }
    return { result: 'Mock AI response', summary: 'Mock AI response', next_step: 'Follow up', body: 'Mock body', subject: 'Mock subject', classification: 'bug', intent: 'general', narrative: 'Mock narrative', commentary: 'Mock commentary', brief: 'Mock brief' };
  },
};

module.exports = mockMetaphor;
