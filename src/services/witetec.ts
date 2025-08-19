import { PaymentRequest, PaymentResponse } from '../types/payment';

const API_KEY = import.meta.env.VITE_WITETEC_API_KEY;
const BASE_URL = 'https://api.witetec.net';

interface WiteTecOrderRequest {
  amount: number;
  description: string;
  customer: {
    name: string;
    email: string;
    document: string;
  };
  external_id: string;
}

interface WiteTecOrderResponse {
  id: string;
  status: string;
  amount: number;
  description: string;
  external_id: string;
  customer: {
    name: string;
    email: string;
    document: string;
  };
  created_at: string;
}

interface WiteTecPixRequest {
  order_id: string;
}

interface WiteTecPixResponse {
  id: string;
  order_id: string;
  qr_code: string;
  qr_code_image: string;
  amount: number;
  status: string;
  expires_at: string;
  created_at: string;
}

interface WiteTecTransactionResponse {
  id: string;
  order_id: string;
  qr_code: string;
  qr_code_image: string;
  amount: number;
  status: string;
  paid_at?: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

class WiteTecService {
  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (!API_KEY) {
      throw new Error('Chave da API WiteTEC não configurada. Verifique as variáveis de ambiente.');
    }

    const url = `${BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `Erro na API WiteTEC (${response.status})`;
      
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async createOrder(orderData: WiteTecOrderRequest): Promise<WiteTecOrderResponse> {
    try {
      console.log('🔄 Criando pedido na WiteTEC:', orderData);
      
      const response = await this.makeRequest<WiteTecOrderResponse>('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
      });

      console.log('✅ Pedido criado com sucesso:', response);
      return response;
    } catch (error) {
      console.error('❌ Erro ao criar pedido:', error);
      throw error;
    }
  }

  async createPixTransaction(pixData: WiteTecPixRequest): Promise<WiteTecPixResponse> {
    try {
      console.log('🔄 Criando transação PIX na WiteTEC:', pixData);
      
      const response = await this.makeRequest<WiteTecPixResponse>('/pix', {
        method: 'POST',
        body: JSON.stringify(pixData),
      });

      console.log('✅ Transação PIX criada com sucesso:', response);
      return response;
    } catch (error) {
      console.error('❌ Erro ao criar transação PIX:', error);
      throw error;
    }
  }

  async getTransaction(transactionId: string): Promise<WiteTecTransactionResponse> {
    try {
      console.log('🔄 Buscando transação na WiteTEC:', transactionId);
      
      const response = await this.makeRequest<WiteTecTransactionResponse>(`/pix/${transactionId}`);

      console.log('✅ Transação encontrada:', response);
      return response;
    } catch (error) {
      console.error('❌ Erro ao buscar transação:', error);
      throw error;
    }
  }

  async createDeposit(paymentData: PaymentRequest): Promise<PaymentResponse> {
    try {
      console.log('🔄 Iniciando processo de pagamento WiteTEC');
      
      // Validar dados
      if (!paymentData.amount || paymentData.amount <= 0) {
        throw new Error('Valor do pagamento é inválido');
      }
      
      if (!paymentData.payer.document || paymentData.payer.document.replace(/\D/g, '').length !== 11) {
        throw new Error('CPF deve ter 11 dígitos');
      }
      
      if (!paymentData.payer.email || !paymentData.payer.email.includes('@')) {
        throw new Error('Email é obrigatório e deve ser válido');
      }

      // 1. Criar pedido
      const orderData: WiteTecOrderRequest = {
        amount: paymentData.amount,
        description: `Ingresso Imagine Dragons - ${paymentData.ticketData?.city || 'Show'}`,
        customer: {
          name: paymentData.payer.name,
          email: paymentData.payer.email,
          document: paymentData.payer.document.replace(/\D/g, ''),
        },
        external_id: paymentData.external_id,
      };

      const order = await this.createOrder(orderData);

      // 2. Criar transação PIX
      const pixData: WiteTecPixRequest = {
        order_id: order.id,
      };

      const pixTransaction = await this.createPixTransaction(pixData);

      // 3. Retornar resposta no formato esperado
      return {
        success: true,
        data: {
          transaction_id: pixTransaction.id,
          qr_code: pixTransaction.qr_code,
          amount: pixTransaction.amount,
          status: pixTransaction.status.toUpperCase(),
          expires_at: pixTransaction.expires_at,
        },
      };
    } catch (error) {
      console.error('❌ Erro no processo de pagamento WiteTEC:', error);
      
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Não foi possível conectar ao gateway de pagamento. Verifique sua conexão com a internet ou tente novamente mais tarde.');
      }
      
      throw error;
    }
  }
}

export const witeTecService = new WiteTecService();