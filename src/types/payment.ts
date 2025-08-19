export interface PaymentRequest {
  amount: number;
  external_id: string;
  payer: {
    name: string;
    email: string;
    document: string;
  };
  ticketData?: {
    city: string;
    sector: string;
    ticketType: string;
    price: number;
  };
}

export interface PaymentResponse {
  success: boolean;
  data: {
    transaction_id: string;
    qr_code: string;
    amount: number;
    status: string;
    expires_at?: string;
  };
  message?: string;
}

export interface WebhookPayload {
  transaction_id: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'EXPIRED';
  amount: number;
  fee?: number;
  net_amount?: number;
  external_id?: string;
  payment_method?: string;
  paid_at?: string;
}

export interface Transaction {
  id?: string;
  transaction_id: string;
  external_id: string;
  amount: number;
  status: string;
  qr_code: string;
  payer_name: string;
  payer_email: string;
  payer_document: string;
  fee?: number;
  net_amount?: number;
  event_city?: string;
  sector_name?: string;
  ticket_type?: string;
  ticket_quantity?: number;
  created_at?: string;
  updated_at?: string;
}