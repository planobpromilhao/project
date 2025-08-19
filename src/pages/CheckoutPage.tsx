import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronUp, ChevronDown, Lock, User } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PaymentModal from '../components/PaymentModal';
import PurchaseDataService from '../services/purchaseDataService';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent, trackAddPaymentInfo } from '../utils/metaPixelEvents';
import { trackGoogleAdsPageView } from '../utils/googleAdsEvents';

interface TicketSelection {
  sectorName: string;
  ticketType: string;
  quantity: number;
  unitPrice: number;
  fees: number;
  total: number;
}

const CheckoutPage = () => {
  const { city } = useParams();
  const navigate = useNavigate();
  const [showOrderSummary, setShowOrderSummary] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [purchaseData, setPurchaseData] = useState<any>(null);
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    dataNascimento: '',
    telefone: '',
    email: '',
    emailIngresso: ''
  });

  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Track page view
    trackViewContent(`Checkout - ${city}`, 'Checkout');
    trackGoogleAdsPageView(`Checkout - ${city}`, window.location.href);
  }, [city]);

  // Carregar dados da compra
  useEffect(() => {
    const savedData = PurchaseDataService.getPurchaseData();
    if (savedData) {
      setPurchaseData(savedData);
    } else {
      // Se não há dados salvos, redirecionar para seleção de ingressos
      navigate(`/ingressos/${city}/mapa`);
    }
  }, [city, navigate]);

  if (!purchaseData) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  // Dados da compra atual
  const ticketSelections: TicketSelection[] = [
    {
      sectorName: purchaseData.sector,
      ticketType: purchaseData.ticketType,
      quantity: purchaseData.quantity,
      unitPrice: purchaseData.price,
      fees: purchaseData.fees,
      total: purchaseData.total
    }
  ];

  const cityData = {
    'belo-horizonte': {
      name: 'Belo Horizonte',
      date: '26/10/2025',
      eventTitle: 'Imagine Dragons - Belo Horizonte - 26/10/2025',
      eventSubtitle: 'Imagine Dragons - 26/10/2025 - Belo Horizonte'
    },
    'brasilia': {
      name: 'Brasília', 
      date: '29/10/2025',
      eventTitle: 'Imagine Dragons - Brasília - 29/10/2025',
      eventSubtitle: 'Imagine Dragons - 29/10/2025 - Brasília'
    },
    'sao-paulo': {
      name: 'São Paulo',
      date: '31/10/2025', 
      eventTitle: 'Imagine Dragons - São Paulo - 31/10/2025',
      eventSubtitle: 'Imagine Dragons - 31/10/2025 - São Paulo'
    }
  };

  const currentCity = cityData[city as keyof typeof cityData];

  const subtotal = ticketSelections.reduce((sum, ticket) => sum + (ticket.unitPrice * ticket.quantity), 0);
  const totalFees = ticketSelections.reduce((sum, ticket) => sum + (ticket.fees * ticket.quantity), 0);
  const insurancePrice = purchaseData.insurance ? 15.00 : 0;
  const finalTotal = subtotal + totalFees + insurancePrice;

  const formatPrice = (price: number) => {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setFormData(prev => ({ ...prev, cpf: formatted }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setFormData(prev => ({ ...prev, telefone: formatted }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isFormValid()) {
      // Track add payment info com valor final
      trackAddPaymentInfo(finalTotal);
      
      // Atualizar dados da compra com informações do cliente
      PurchaseDataService.updatePurchaseData({
        customerName: formData.nome,
        customerEmail: formData.email,
        customerDocument: formData.cpf,
        customerPhone: formData.telefone,
        customerBirthDate: formData.dataNascimento
      });
      
      // Abrir modal de pagamento PIX
      setShowPaymentModal(true);
    }
  };

  const isFormValid = () => {
    return formData.nome && 
           formData.cpf && 
           formData.dataNascimento && 
           formData.telefone && 
           formData.email && 
           formData.emailIngresso;
  };

  // Dados para o modal de pagamento
  const paymentData = {
    orderData: {
      external_id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount: finalTotal
    },
    customerData: {
      name: formData.nome,
      email: formData.email,
      document: formData.cpf
    },
    ticketData: {
      city: city || 'sao-paulo',
      sector: purchaseData.sector,
      ticketType: purchaseData.ticketType,
      price: purchaseData.price,
      quantity: purchaseData.quantity
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gray-100">
        <MetaPixel />
        <Header />
        
        {/* Event Header */}
        <div className="bg-blue-600 text-white py-3">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white rounded overflow-hidden flex-shrink-0">
                <img 
                  src="https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=40&h=40"
                  alt="Imagine Dragons"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xs lg:text-sm font-medium truncate">{currentCity?.eventTitle}</h1>
                <p className="text-xs text-blue-200 truncate">{currentCity?.eventSubtitle}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-gray-100 py-6">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Personal Information Section */}
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <User className="w-5 h-5 text-blue-600" />
                    <h2 className="text-lg font-medium text-gray-900">
                      Dados Pessoais
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        id="nome"
                        name="nome"
                        value={formData.nome}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Digite seu nome completo"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="cpf" className="block text-sm font-medium text-gray-700 mb-1">
                        CPF *
                      </label>
                      <input
                        type="text"
                        id="cpf"
                        name="cpf"
                        value={formData.cpf}
                        onChange={handleCPFChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="000.000.000-00"
                        maxLength={14}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="dataNascimento" className="block text-sm font-medium text-gray-700 mb-1">
                        Data de Nascimento *
                      </label>
                      <input
                        type="date"
                        id="dataNascimento"
                        name="dataNascimento"
                        value={formData.dataNascimento}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 mb-1">
                        Telefone *
                      </label>
                      <input
                        type="tel"
                        id="telefone"
                        name="telefone"
                        value={formData.telefone}
                        onChange={handlePhoneChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="(11) 99999-9999"
                        maxLength={15}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        E-mail *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="seu@email.com"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="emailIngresso" className="block text-sm font-medium text-gray-700 mb-1">
                        E-mail para receber o ingresso digital *
                      </label>
                      <input
                        type="email"
                        id="emailIngresso"
                        name="emailIngresso"
                        value={formData.emailIngresso}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="seu@email.com"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Notice */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Lock className="w-5 h-5 text-green-600" />
                  <div className="text-sm text-green-800">
                    <p className="font-medium">Compra 100% segura</p>
                    <p>Seus dados estão protegidos por criptografia SSL</p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <button
                  type="submit"
                  disabled={!isFormValid()}
                  className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Pagar com PIX - {formatPrice(finalTotal)}
                </button>
              </div>

            </form>

            {/* Order Summary - Fixed at bottom on mobile, expandable */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:relative lg:border-t-0 lg:rounded-lg lg:shadow-sm lg:mt-6">
              {/* Summary Header - Always visible */}
              <div 
                className="flex items-center justify-between p-4 cursor-pointer lg:cursor-default"
                onClick={() => setShowOrderSummary(!showOrderSummary)}
              >
                <div className="flex items-center space-x-2">
                  <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                    1
                  </span>
                  <span className="font-medium text-gray-900">Total</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-lg text-gray-900">
                    {formatPrice(finalTotal)}
                  </span>
                  <div className="lg:hidden">
                    {showOrderSummary ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expandable Summary Details */}
              <div className={`${showOrderSummary ? 'block' : 'hidden'} lg:block border-t border-gray-200 lg:border-t-0`}>
                <div className="p-4 space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">Resumo da seleção</h3>
                    <button className="text-sm text-blue-600 hover:text-blue-800">
                      Cancelar seleção
                    </button>
                  </div>

                  {/* Event Info */}
                  <div>
                    <h4 className="text-sm font-medium text-blue-600 mb-2">
                      {currentCity?.eventTitle}
                    </h4>
                    
                    {/* Ticket Details */}
                    {ticketSelections.map((ticket, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-700">
                            {ticket.quantity} x {ticket.sectorName} - {ticket.ticketType} ({formatPrice(ticket.unitPrice)})
                          </span>
                          <span className="text-gray-900">
                            {formatPrice(ticket.unitPrice * ticket.quantity)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Fees */}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">Taxa de serviço</span>
                    <span className="text-gray-900">{formatPrice(totalFees)}</span>
                  </div>

                  {/* Insurance */}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">Seguro</span>
                    <span className="text-gray-900">{formatPrice(insurancePrice)}</span>
                  </div>

                  {/* Final Total */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium">
                          1
                        </span>
                        <span className="font-medium text-gray-900">Total</span>
                      </div>
                      <span className="font-bold text-lg text-gray-900">
                        {formatPrice(finalTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Spacer for fixed bottom element on mobile */}
            <div className="h-20 lg:hidden"></div>
          </div>
        </div>

        <Footer />
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        paymentData={paymentData}
      />
    </>
  );
};

export default CheckoutPage;