import React from 'react';
import { Check, Ticket, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackPurchase } from '../utils/metaPixelEvents';
import { trackGoogleAdsPurchase } from '../utils/googleAdsEvents';

interface PaymentConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionData: {
    transaction_id: string;
    amount: number;
    customer_email: string;
    ticket_quantity: number;
  };
}

const PaymentConfirmationModal: React.FC<PaymentConfirmationModalProps> = ({ 
  isOpen, 
  onClose, 
  transactionData 
}) => {
  const formatPrice = (price: number) => {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
  };

  // Track purchase when modal opens
  React.useEffect(() => {
    if (isOpen && transactionData) {
      // Evento principal: Purchase
      trackPurchase(
        transactionData.amount,
        transactionData.transaction_id,
        transactionData.ticket_quantity,
        [`ticket_${transactionData.transaction_id}`]
      );
      
      // Evento do Google Ads: Purchase
      trackGoogleAdsPurchase(
        transactionData.amount,
        transactionData.transaction_id
      );
    }
  }, [isOpen, transactionData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full overflow-hidden shadow-xl">
        {/* Header com ícone de sucesso */}
        <div className="bg-green-600 p-6 text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Pagamento Confirmado!</h2>
          <p className="text-green-100 text-sm">
            Seu pagamento foi processado com sucesso
          </p>
        </div>

        {/* Conteúdo */}
        <div className="p-6">
          {/* Informações da transação */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Valor pago:</span>
                <span className="font-semibold text-gray-900">{formatPrice(transactionData.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ingressos:</span>
                <span className="font-semibold text-gray-900">
                  {transactionData.ticket_quantity} ingresso{transactionData.ticket_quantity > 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-semibold text-gray-900 text-xs">{transactionData.customer_email}</span>
              </div>
            </div>
          </div>

          {/* Mensagem informativa */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">
              <strong>Seus ingressos já estão ativos!</strong><br />
              Para acessar seus ingressos a qualquer momento basta ir na aba de "Meus Ingressos\" e realizar a busca através do seu e-mail.
            </p>
          </div>

          {/* Botões de ação */}
          <div className="space-y-3">
            <Link
              to="/meus-ingressos"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold text-center hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              onClick={onClose}
            >
              <Ticket className="w-5 h-5" />
              <span>Meus Ingressos</span>
            </Link>
            
            <Link
              to="/"
              className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold text-center hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
              onClick={onClose}
            >
              <Home className="w-5 h-5" />
              <span>Início</span>
            </Link>
          </div>

          {/* Informação adicional */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Guarde este comprovante para suas referências. Em caso de dúvidas, entre em contato com nosso suporte.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentConfirmationModal;