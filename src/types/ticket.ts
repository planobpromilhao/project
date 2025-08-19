export interface Ticket {
  id?: string;
  transaction_id: string;
  ticket_code: string;
  event_name: string;
  event_date: string;
  event_time: string;
  venue_name: string;
  venue_address: string;
  city: string;
  sector_name: string;
  ticket_type: string;
  price: number;
  buyer_name: string;
  buyer_email: string;
  buyer_document: string;
  qr_code_data: string;
  status: string;
  event_image?: string;
  doors_open?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TicketCreateData {
  transaction_id: string;
  event_city: string;
  sector_name: string;
  ticket_type: string;
  price: number;
  buyer_name: string;
  buyer_email: string;
  buyer_document: string;
  quantity?: number;
}

export interface PurchaseData {
  city: string;
  sector: string;
  ticketType: string;
  quantity: number;
  price: number;
  fees: number;
  total: number;
  customerName: string;
  customerEmail: string;
  customerDocument: string;
  customerPhone?: string;
  customerBirthDate?: string;
  insurance?: boolean;
}