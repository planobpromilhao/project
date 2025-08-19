import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronUp, ChevronDown } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PurchaseDataService from '../services/purchaseDataService';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent } from '../utils/metaPixelEvents';

interface TicketSelection {
  sectorName: string;
  ticketType: string;
  quantity: number;
  unitPrice: number;
  fees: number;
  total: number;
}

const InsurancePage = () => {
  const { city } = useParams();
  const navigate = useNavigate();
  const [selectedInsurance, setSelectedInsurance] = useState<'yes' | 'no' | null>(null);
  const [showOrderSummary, setShowOrderSummary] = useState(false);
  const [purchaseData, setPurchaseData] = useState<any>(null);

  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Track page view
    trackViewContent(`Insurance Selection - ${city}`, 'Insurance');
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
  const insurancePrice = 15.00;
  const finalTotal = subtotal + totalFees + (selectedInsurance === 'yes' ? insurancePrice : 0);

  const formatPrice = (price: number) => {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
  };

  const handleContinue = () => {
    if (selectedInsurance) {
      // Atualizar dados da compra com informação do seguro
      PurchaseDataService.updatePurchaseData({
        insurance: selectedInsurance === 'yes'
      });
      
      // Navegar para a página de termos e condições
      navigate(`/ingressos/${city}/termos`);
    }
  };

  return (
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
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Insurance Section */}
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-6">
                Imprevistos acontecem! Que tal proteger o seu pedido por um valor acessível?
              </h2>

              {/* Insurance Options */}
              <div className="space-y-4">
                {/* Yes Option */}
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="insurance"
                    value="yes"
                    checked={selectedInsurance === 'yes'}
                    onChange={() => setSelectedInsurance('yes')}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 pr-4">
                        <span className="text-sm font-medium text-gray-900">
                          Sim, quero contratar o seguro para me proteger de imprevistos que me impeçam de ir ao evento.
                        </span>
                      </div>
                      <span className="text-sm font-medium text-green-600 whitespace-nowrap">
                        {formatPrice(insurancePrice)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">
                      Com o seguro você receberá reembolso do valor do ingresso + taxas nas situações cobertas{' '}
                      <a href="#" className="text-blue-600 hover:text-blue-800 underline">
                        pela apólice indicadas a seguir
                      </a>
                    </p>
                  </div>
                </label>

                {/* No Option */}
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="insurance"
                    value="no"
                    checked={selectedInsurance === 'no'}
                    onChange={() => setSelectedInsurance('no')}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 pr-4">
                        <span className="text-sm font-medium text-gray-900">
                          Não, com certeza irei ao evento e entendo que em caso de imprevistos ou emergências não tenho direito a qualquer reembolso por não comparecer.
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-600 whitespace-nowrap">
                        {formatPrice(0)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">
                      Em caso de emergências ou imprevistos de força maior*, entendo que não tenho direito a qualquer reembolso.
                    </p>
                  </div>
                </label>
              </div>

              {/* Continue Button */}
              <div className="mt-8">
                <button
                  onClick={handleContinue}
                  disabled={!selectedInsurance}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Continuar
                </button>
              </div>
            </div>
          </div>

          {/* Order Summary - Fixed at bottom on mobile, expandable */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:relative lg:border-t-0 lg:rounded-lg lg:shadow-sm">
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

                {/* Insurance (if selected) */}
                {selectedInsurance === 'yes' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">Seguro</span>
                    <span className="text-gray-900">{formatPrice(insurancePrice)}</span>
                  </div>
                )}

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
  );
};

export default InsurancePage;