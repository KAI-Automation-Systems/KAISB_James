import type { SessionInput } from '@/types'

export const EXAMPLE_INTAKE: SessionInput = {
  consultant_notes: `Client: Vandenberg Logistics BV — mid-sized freight forwarding company, 45 employees.
Current situation: All shipment status updates are handled manually. Customer service team spends 3–4 hours/day copy-pasting tracking info from 6 different carrier portals into emails to clients. Clients are complaining about slow updates and errors. They're using Office 365, a legacy TMS (Transport Management System) called FreightView Pro (has REST API), and WhatsApp Business for client comms.
Desired outcome: Clients receive automatic real-time shipment updates via email and WhatsApp without manual intervention. Internal team should be freed from copy-paste work.
They mentioned GDPR is relevant because they handle shipments for pharmaceutical clients. Budget somewhere between 8K and 15K. They want something running within 8 weeks.`,
  desired_outcome:
    'Automated real-time shipment status updates to clients via email and WhatsApp, eliminating manual copy-paste work for the customer service team.',
  existing_tools:
    'Office 365 (Outlook, Teams), FreightView Pro TMS (REST API available), WhatsApp Business, Excel for internal reporting',
  data_privacy:
    'Handles pharmaceutical shipments — GDPR applies. Some shipment data is commercially sensitive. No personal health data involved.',
  sector: 'Logistiek & Transport',
  budget_indication: 12000,
}

