import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Loader2 } from 'lucide-react';
import QRCode from 'qrcode';
import { witeTecService } from '../services/witetec';
import { TransactionService } from '../services/supabase';
import { TicketService } from '../services/ticketService';
import PaymentConfirmationModal from './PaymentConfirmationModal';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentData: {
    orderData: {
      external_id: string;
      amount: number;
    };
    customerData: {
      name: string;
      email: string;
      document: string;
    };
    ticketData: {
      city: string;
      sector: string;
      ticketType: string;
      price: number;
      quantity: number;
    };
  };
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, paymentData }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentResponse, setPaymentResponse] = useState<{
    transaction_id: string;
    qr_code: string;
    amount: number;
    status: string;
  } | null>(null);
  const [qrCodeImage, setQrCodeImage] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'EXPIRED'>('PENDING');
  const [statusCheckInterval, setStatusCheckInterval] = useState<NodeJS.Timeout | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [confirmedTransaction, setConfirmedTransaction] = useState<any>(null);

  const formatPrice = (price: number) => {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
  };

  // Função para verificar status da transação
  const checkPaymentStatus = async (transactionId: string) => {
    try {
      const transaction = await TransactionService.getTransactionByTransactionId(transactionId);
      if (transaction && transaction.status !== paymentStatus) {
        setPaymentStatus(transaction.status as any);
        
        // Se o pagamento foi concluído, parar de verificar
        if (transaction.status === 'COMPLETED') {
          if (statusCheckInterval) {
            clearInterval(statusCheckInterval);
            setStatusCheckInterval(null);
          }
          
          // Preparar dados para o modal de confirmação
          setConfirmedTransaction({
            transaction_id: transaction.transaction_id,
            amount: transaction.amount,
            customer_email: transaction.payer_email,
            ticket_quantity: transaction.ticket_quantity || 1
          });
          
          // Fechar modal de pagamento e mostrar modal de confirmação
          setShowConfirmationModal(true);
        } else if (transaction.status === 'FAILED' || transaction.status === 'CANCELLED' || transaction.status === 'EXPIRED') {
          if (statusCheckInterval) {
            clearInterval(statusCheckInterval);
            setStatusCheckInterval(null);
          }
          
          // Mostrar mensagem de erro
          setError(`Pagamento ${transaction.status.toLowerCase()}. Tente novamente.`);
        }
      }
    } catch (error) {
    }
  };

  const generatePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      // Validar dados antes de processar
      if (!paymentData.orderData.amount || paymentData.orderData.amount <= 0) {
        throw new Error('Valor do pagamento é inválido');
      }
      
      if (!paymentData.customerData.document || paymentData.customerData.document.replace(/\D/g, '').length !== 11) {
        throw new Error('CPF deve ter 11 dígitos');
      }
      
      if (!paymentData.customerData.email || !paymentData.customerData.email.includes('@')) {
        throw new Error('Email é obrigatório e deve ser válido');
      }
      
      // Preparar dados para a API ATLASPAG
      const paymentRequest = {
        amount: paymentData.orderData.amount,
        external_id: paymentData.orderData.external_id,
        payer: {
          name: paymentData.customerData.name,
          email: paymentData.customerData.email,
          document: paymentData.customerData.document.replace(/\D/g, '') // Remove formatação do CPF
        },
        ticketData: paymentData.ticketData
      };
      
      // Fazer chamada para a API WiteTEC
      const response = await witeTecService.createDeposit(paymentRequest);
      if (response.success && response.data) {
        setPaymentResponse(response.data);

        // Gerar imagem do QR Code
        const qrImageUrl = await QRCode.toDataURL(response.data.qr_code, {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        setQrCodeImage(qrImageUrl);

        // Salvar transação no Supabase
        await TransactionService.createTransaction({
          transaction_id: response.data.transaction_id,
          external_id: paymentData.orderData.external_id,
          amount: paymentData.orderData.amount,
          status: response.data.status,
          qr_code: response.data.qr_code,
          payer_name: paymentData.customerData.name,
          payer_email: paymentData.customerData.email,
          payer_document: paymentData.customerData.document.replace(/\D/g, ''),
          event_city: paymentData.ticketData.city,
          sector_name: paymentData.ticketData.sector,
          ticket_type: paymentData.ticketData.ticketType,
          ticket_quantity: paymentData.ticketData.quantity
        });


        // Criar ingressos após salvar a transação
        try {
          await TicketService.createTickets({
            transaction_id: response.data.transaction_id,
            event_city: paymentData.ticketData.city,
            sector_name: paymentData.ticketData.sector,
            ticket_type: paymentData.ticketData.ticketType,
            price: paymentData.ticketData.price,
            buyer_name: paymentData.customerData.name,
            buyer_email: paymentData.customerData.email,
            buyer_document: paymentData.customerData.document.replace(/\D/g, ''),
            quantity: paymentData.ticketData.quantity
          });
          
          // Iniciar verificação periódica do status da transação
          const interval = setInterval(() => {
            checkPaymentStatus(response.data.transaction_id);
          }, 5000); // Verificar a cada 5 segundos
          
          setStatusCheckInterval(interval);
        } catch (ticketError) {
          // Não interromper o fluxo, apenas logar o erro
        }
      } else {
        throw new Error('Resposta inválida da API de pagamento');
      }
    } catch (err) {
      
      let errorMessage = 'Erro ao gerar pagamento PIX';
      
      if (err instanceof Error) {
        errorMessage = err.message;
        
        // Personalizar mensagens de erro para o usuário
        if (err.message.includes('Liquidfy')) {
          errorMessage = 'Serviço de pagamento temporariamente indisponível. Tente novamente em alguns minutos.';
        } else if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
          errorMessage = 'Problema de conexão. Verifique sua internet e tente novamente.';
        } else if (err.message.includes('credenciais')) {
          errorMessage = 'Erro de configuração do sistema de pagamento. Entre em contato com o suporte.';
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (paymentResponse?.qr_code) {
      try {
        await navigator.clipboard.writeText(paymentResponse.qr_code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
      }
    }
  };

  // Gerar pagamento quando o modal abrir
  useEffect(() => {
    if (isOpen && !paymentResponse && !loading) {
      generatePayment();
    }
  }, [isOpen]);

  // Reset state quando fechar
  useEffect(() => {
    if (!isOpen) {
      // Limpar interval quando fechar o modal
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
        setStatusCheckInterval(null);
      }
      setPaymentResponse(null);
      setQrCodeImage('');
      setError(null);
      setLoading(false);
      setCopied(false);
      setPaymentStatus('PENDING');
    }
  }, [isOpen]);

  // Cleanup do interval quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval);
      }
    };
  }, [statusCheckInterval]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Pagamento PIX</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-gray-600">Gerando código PIX...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 text-sm">{error}</p>
              <button
                onClick={generatePayment}
                className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Tentar novamente
              </button>
            </div>
          )}

          {paymentResponse && (
            <>
              {/* Valor */}
              <div className="text-center mb-6">
                <p className="text-gray-600 text-sm mb-1">Valor a pagar</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatPrice(paymentData.orderData.amount)}
                </p>
                
                {/* Status do Pagamento */}
                <div className="mt-3">
                  {paymentStatus === 'PENDING' && (
                    <div className="flex items-center justify-center space-x-2 text-orange-600">
                      <div className="w-2 h-2 bg-orange-600 rounded-full animate-pulse"></div>
                      <span className="text-sm">Aguardando pagamento...</span>
                    </div>
                  )}
                  {paymentStatus === 'COMPLETED' && (
                    <div className="flex items-center justify-center space-x-2 text-green-600">
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">Pagamento confirmado!</span>
                    </div>
                  )}
                  {(paymentStatus === 'FAILED' || paymentStatus === 'CANCELLED' || paymentStatus === 'EXPIRED') && (
                    <div className="flex items-center justify-center space-x-2 text-red-600">
                      <X className="w-4 h-4" />
                      <span className="text-sm font-medium">Pagamento {paymentStatus.toLowerCase()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* QR Code */}
              <div className="text-center mb-6">
                {qrCodeImage && (
                  <img
                    src={qrCodeImage}
                    alt="QR Code PIX"
                    className="w-64 h-64 mx-auto mb-4 border border-gray-200 rounded-lg"
                  />
                )}
                <p className="text-sm text-gray-600 mb-4">
                  Escaneie o QR Code com o app do seu banco ou copie o código PIX
                </p>
              </div>

              {/* Código PIX */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código PIX:
                </label>
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="flex-1 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-sm font-mono leading-relaxed break-all text-gray-800">
                      {paymentResponse.qr_code}
                    </p>
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Instruções */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Como pagar:</h3>
                <ol className="text-sm text-blue-800 space-y-1">
                  <li>1. Abra o app do seu banco</li>
                  <li>2. Escolha a opção PIX</li>
                  <li>3. Escaneie o QR Code ou cole o código</li>
                </ol>
                <p className="text-xs text-blue-700 mt-3">
                  <strong>Nota:</strong> O pagamento será processado automaticamente após a confirmação.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Modal de Confirmação de Pagamento */}
      <PaymentConfirmationModal
        isOpen={showConfirmationModal}
        onClose={() => {
          setShowConfirmationModal(false);
          onClose();
        }}
        transactionData={confirmedTransaction}
      />
    </div>
  );
};

export default PaymentModal;