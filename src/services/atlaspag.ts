import { PaymentRequest, PaymentResponse } from '../types/payment';

const CLIENT_ID = import.meta.env.VITE_ATLASPAG_CLIENT_ID;
const CLIENT_SECRET = import.meta.env.VITE_ATLASPAG_CLIENT_SECRET;
const BASE_URL = 'https://api.atlaspag.co';

class AtlasPagService {
  private token: string | null = null;
  private tokenExpiry: number = 0;

  private async authenticate(): Promise<string> {
    // Verificar se o token ainda é válido
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    // Verificar se as credenciais estão configuradas
    if (!CLIENT_ID || !CLIENT_SECRET) {
      throw new Error('Credenciais ATLASPAG não configuradas. Verifique as variáveis de ambiente.');
    }

    try {
      
      const response = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
        }),
      });


      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(`Erro na autenticação: ${response.status} - ${responseText}`);
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error('Resposta inválida da API de autenticação');
      }

      
      // Verificar diferentes formatos de resposta
      this.token = data.token || data.access_token || data.data?.token || data.data?.access_token;
      
      if (!this.token) {
        throw new Error('Token de acesso não encontrado na resposta da API');
      }

      // Definir expiração para 50 minutos (assumindo token de 1 hora)
      this.tokenExpiry = Date.now() + (50 * 60 * 1000);
      
      return this.token;
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Não foi possível conectar ao gateway de pagamento. Verifique sua conexão com a internet ou tente novamente mais tarde.');
      }
      throw new Error(`Falha na autenticação com o gateway de pagamento: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    }
  }

  async createDeposit(paymentData: PaymentRequest): Promise<PaymentResponse> {
    try {
      
      // Obter token de autenticação
      const token = await this.authenticate();

      // Preparar dados para a API ATLASPAG
      const depositData = {
        amount: paymentData.amount,
        external_id: paymentData.external_id,
        clientCallbackUrl: `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/atlaspag-webhook`,
        payer: {
          name: paymentData.payer.name,
          email: paymentData.payer.email,
          document: paymentData.payer.document.replace(/\D/g, '') // Remove formatação do CPF
        }
      };


      // Validar dados antes de enviar
      if (!depositData.amount || depositData.amount <= 0) {
        throw new Error('Valor do pagamento inválido');
      }
      
      if (!depositData.external_id) {
        throw new Error('ID externo da transação é obrigatório');
      }
      
      if (!depositData.payer.document || depositData.payer.document.length < 11) {
        throw new Error('CPF do pagador é obrigatório e deve ter pelo menos 11 dígitos');
      }
      const response = await fetch(`${BASE_URL}/api/payments/deposit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(depositData),
      });


      const responseText = await response.text();

      if (!response.ok) {
        
        // Tentar fazer parse da resposta de erro para obter mais detalhes
        let errorDetails = responseText;
        try {
          const errorData = JSON.parse(responseText);
          errorDetails = errorData.error || errorData.message || responseText;
        } catch (parseError) {
          // Manter responseText original se não conseguir fazer parse
        }
        
        // Se for erro 401, tentar reautenticar
        if (response.status === 401) {
          this.token = null;
          this.tokenExpiry = 0;
          
          // Tentar novamente com novo token
          return this.createDeposit(paymentData);
        }
        
        // Tratar erros específicos do ATLASPAG
        if (response.status === 500) {
          if (errorDetails.includes('Failed to generate QRCode with Liquidfy')) {
            throw new Error('Erro interno do gateway de pagamento (Liquidfy). Verifique suas credenciais ou tente novamente em alguns minutos. Se o problema persistir, entre em contato com o suporte.');
          } else {
            throw new Error(`Erro interno do servidor de pagamento: ${errorDetails}`);
          }
        } else if (response.status === 400) {
          throw new Error(`Dados de pagamento inválidos: ${errorDetails}`);
        } else if (response.status === 403) {
          throw new Error(`Acesso negado. Verifique suas credenciais ATLASPAG: ${errorDetails}`);
        } else {
          throw new Error(`Erro ao processar pagamento (${response.status}): ${errorDetails}`);
        }
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error('Resposta inválida da API de depósito');
      }

      
      // A resposta tem a estrutura: { message: "...", qrCodeResponse: { transactionId, qrcode, amount, status } }
      const qrCodeResponse = data.qrCodeResponse;
      
      if (!qrCodeResponse) {
        throw new Error('Resposta da API não contém qrCodeResponse');
      }
      
      if (!qrCodeResponse.transactionId) {
        throw new Error('ID da transação não encontrado na resposta da API');
      }

      if (!qrCodeResponse.qrcode) {
        throw new Error('Código PIX não encontrado na resposta da API');
      }
      
      // Transformar resposta para o formato esperado
      return {
        success: true,
        data: {
          transaction_id: qrCodeResponse.transactionId,
          qr_code: qrCodeResponse.qrcode,
          amount: qrCodeResponse.amount || paymentData.amount,
          status: qrCodeResponse.status || 'PENDING'
        }
      };
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Não foi possível conectar ao gateway de pagamento. Verifique sua conexão com a internet ou tente novamente mais tarde.');
      }
      throw error;
    }
  }
}

export const atlasPagService = new AtlasPagService();