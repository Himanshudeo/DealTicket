export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type Platform = 'flipkart' | 'amazon' | 'other';

export interface Ticket {
  id: string;
  ticket_number: string;
  name: string;
  address: string;
  mobile_number: string;
  whatsapp_number: string;
  product_link: string;
  platform: Platform;
  status: TicketStatus;
  admin_reply: string | null;
  discount_amount: string | null;
  created_at: string;
  updated_at: string;
}

export interface Feedback {
  id: string;
  ticket_id: string | null;
  customer_name: string;
  rating: number;
  message: string;
  created_at: string;
}

export type Page = 'home' | 'ticket-success' | 'track-ticket' | 'admin' | 'admin-login';
