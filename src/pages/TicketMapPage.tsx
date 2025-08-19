import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Minus, RotateCcw, ChevronDown } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PurchaseDataService from '../services/purchaseDataService';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent, trackInitiateCheckout, trackStartPurchaseFlow } from '../utils/metaPixelEvents';
import { trackGoogleAdsPageView, trackGoogleAdsViewItem, trackGoogleAdsBeginCheckout } from '../utils/googleAdsEvents';

const TicketMapPage = () => {
  const { city } = useParams();
  const navigate = useNavigate();
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [ticketQuantities, setTicketQuantities] = useState<{[key: string]: {[key: string]: number}}>({});

  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Track início do processo de compra
    trackStartPurchaseFlow(currentCity?.name || city || 'Unknown');
    trackViewContent(`Ticket Selection - ${currentCity?.name}`, 'Ticket Selection');
    
    // Track Google Ads page view
    trackGoogleAdsPageView(`Ticket Selection - ${currentCity?.name}`, window.location.href);
  }, [city]);

  const cityData = {
    'belo-horizonte': {
      name: 'Belo Horizonte',
      date: '26/10/2025',
      venue: 'Estádio Mineirão',
      eventTitle: 'Imagine Dragons - Belo Horizonte - 26/10/2025 - Pré-venda Artista',
      eventSubtitle: 'Imagine Dragons - 26/10/2025 - Belo Horizonte',
      mapImage: '/c92cef64-3525-47b5-a282-09f83d6a4bcc.png'
    },
    'brasilia': {
      name: 'Brasília',
      date: '29/10/2025',
      venue: 'Arena BRB Mané Garrincha',
      eventTitle: 'Imagine Dragons - Brasília - 29/10/2025 - Pré-venda Artista',
      eventSubtitle: 'Imagine Dragons - 29/10/2025 - Brasília',
      mapImage: '/brasilia.png'
    },
    'sao-paulo': {
      name: 'São Paulo',
      date: '31/10/2025',
      venue: 'Estádio do Morumbis',
      eventTitle: 'Imagine Dragons - São Paulo - 31/10/2025 - Pré-venda Artista',
      eventSubtitle: 'Imagine Dragons - 31/10/2025 - São Paulo',
      mapImage: '/sp.png'
    }
  };

  // Tipos de ingressos disponíveis
  const ticketTypes = [
    {
      id: 'inteira',
      name: 'Inteira',
      multiplier: 1,
      fees: 0.2 // 20% de taxa
    },
    {
      id: 'meia',
      name: 'Meia-Entrada',
      multiplier: 0.5,
      fees: 0.2
    },
    {
      id: 'idoso',
      name: 'Desc. 50% - Estatuto Idoso',
      multiplier: 0.5,
      fees: 0.2
    },
    {
      id: 'pcd',
      name: 'Meia-Entrada PCD',
      multiplier: 0.5,
      fees: 0.2
    }
  ];

  // Setores específicos para cada cidade - ORDENADOS POR PREÇO (MAIS BARATOS PRIMEIRO)
  const getSectorsForCity = (cityKey: string) => {
    if (cityKey === 'belo-horizonte') {
      return [
        {
          id: 'cadeira-superior',
          name: 'Cadeira Superior',
          basePrice: 540.00, // Inteira: R$ 540,00 (meia: R$ 270,00)
          status: 'Sem lugar marcado',
          color: '#F09B37'
        },
        {
          id: 'pista',
          name: 'Pista',
          basePrice: 580.00, // Inteira: R$ 580,00 (meia: R$ 290,00)
          status: 'Sem lugar marcado',
          color: '#01FEF1'
        },
        {
          id: 'cadeira-inferior',
          name: 'Cadeira Inferior',
          basePrice: 760.00, // Inteira: R$ 760,00 (meia: R$ 380,00)
          status: 'Sem lugar marcado',
          color: '#B70000'
        },
        {
          id: 'cadeira-inferior-roxa',
          name: 'Cadeira Inferior Roxa',
          basePrice: 760.00, // Inteira: R$ 760,00 (meia: R$ 380,00)
          status: 'Sem lugar marcado',
          color: '#941AFB'
        },
        {
          id: 'pista-premium',
          name: 'Pista Premium',
          basePrice: 920.00, // Inteira: R$ 920,00 (meia: R$ 460,00)
          status: 'Sem lugar marcado',
          color: '#024BFF'
        },
        {
          id: 'pit-a',
          name: 'Pit A',
          basePrice: 1800.00, // Inteira: R$ 1.800,00 (meia: R$ 900,00)
          status: 'Sem lugar marcado',
          color: '#00A664'
        },
        {
          id: 'pit-b',
          name: 'Pit B',
          basePrice: 1800.00, // Inteira: R$ 1.800,00 (meia: R$ 900,00)
          status: 'Sem lugar marcado',
          color: '#FF27F4'
        },
        {
          id: 'pacote-entrada-antecipada',
          name: 'Pacote Entrada Antecipada',
          basePrice: 2201.84, // Preço fixo conforme imagem
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        },
        {
          id: 'vip-area-experience',
          name: 'Vip Area Experience',
          basePrice: 4805.53, // Preço fixo conforme imagem
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        },
        {
          id: 'ultimate-vip-experience',
          name: 'Ultimate Vip Experience',
          basePrice: 35615.86, // Preço fixo conforme imagem
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        }
      ];
    } else if (cityKey === 'brasilia') {
      return [
        {
          id: 'pista',
          name: 'Pista',
          basePrice: 460.00, // A partir de R$ 230,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#01FEF1'
        },
        {
          id: 'arquibancada',
          name: 'Arquibancada',
          basePrice: 460.00, // A partir de R$ 230,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#941AFB'
        },
        {
          id: 'cadeira-inferior',
          name: 'Cadeira Inferior',
          basePrice: 720.00, // A partir de R$ 360,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#E38311'
        },
        {
          id: 'pista-premium',
          name: 'Pista Premium',
          basePrice: 850.00, // A partir de R$ 425,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#024BFF'
        },
        {
          id: 'pit-a',
          name: 'Pit A',
          basePrice: 1800.00, // A partir de R$ 900,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#00A664'
        },
        {
          id: 'pit-b',
          name: 'Pit B',
          basePrice: 1800.00, // A partir de R$ 900,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#FF27F4'
        },
        {
          id: 'pacote-entrada-antecipada',
          name: 'Pacote Entrada Antecipada',
          basePrice: 4403.68, // A partir de R$ 2.201,84 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        },
        {
          id: 'vip-area-experience',
          name: 'Vip Area Experience',
          basePrice: 9611.06, // A partir de R$ 4.805,53 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        },
        {
          id: 'ultimate-vip-experience',
          name: 'Ultimate Vip Experience',
          basePrice: 71231.72, // A partir de R$ 35.615,86 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        }
      ];
    } else if (cityKey === 'sao-paulo') {
      return [
        {
          id: 'arquibancada',
          name: 'Arquibancada',
          basePrice: 490.00, // A partir de R$ 245,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#941AFB'
        },
        {
          id: 'pista',
          name: 'Pista',
          basePrice: 560.00, // A partir de R$ 280,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#01FEF1'
        },
        {
          id: 'cadeira-superior',
          name: 'Cadeira Superior',
          basePrice: 860.00, // A partir de R$ 430,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#F09B37'
        },
        {
          id: 'cadeira-inferior',
          name: 'Cadeira Inferior',
          basePrice: 920.00, // A partir de R$ 460,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#F70000'
        },
        {
          id: 'pista-premium',
          name: 'Pista Premium',
          basePrice: 1880.00, // A partir de R$ 940,00 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#024BFF'
        },
        {
          id: 'pit-a',
          name: 'Pit A',
          basePrice: 1800.00, // A partir de R$ 900,00 (meia-entrada) - mantido
          status: 'Sem lugar marcado',
          color: '#00A664'
        },
        {
          id: 'pit-b',
          name: 'Pit B',
          basePrice: 1800.00, // A partir de R$ 900,00 (meia-entrada) - mantido
          status: 'Sem lugar marcado',
          color: '#FF27F4'
        },
        {
          id: 'pacote-entrada-antecipada',
          name: 'Pacote Entrada Antecipada',
          basePrice: 4403.68, // A partir de R$ 2.201,84 (meia-entrada) - mantido
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        },
        {
          id: 'vip-area-experience',
          name: 'Vip Area Experience',
          basePrice: 9611.06, // A partir de R$ 4.805,53 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        },
        {
          id: 'ultimate-vip-experience',
          name: 'Ultimate Vip Experience',
          basePrice: 71231.72, // A partir de R$ 35.615,86 (meia-entrada)
          status: 'Sem lugar marcado',
          color: '#66FFB3'
        }
      ];
    } else {
      return [];
    }
  };

  const sectors = getSectorsForCity(city || '');
  const currentCity = cityData[city as keyof typeof cityData];

  if (!currentCity) {
    return <div>Cidade não encontrada</div>;
  }

  const handleSectorClick = (sectorId: string) => {
    setSelectedSector(sectorId);
    
    // Track Google Ads view item
    const sector = sectors.find(s => s.id === sectorId);
    if (sector) {
      trackGoogleAdsViewItem(
        sectorId,
        `${sector.name} - ${currentCity?.name}`,
        sector.basePrice * 0.5
      );
    }
    
    // Scroll suave para o topo da página quando uma seção é selecionada
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleReset = () => {
    setZoomLevel(1);
  };

  const updateTicketQuantity = (sectorId: string, ticketTypeId: string, quantity: number) => {
    setTicketQuantities(prev => ({
      ...prev,
      [sectorId]: {
        ...prev[sectorId],
        [ticketTypeId]: Math.max(0, Math.min(quantity, 8))
      }
    }));
  };

  const getTicketQuantity = (sectorId: string, ticketTypeId: string) => {
    return ticketQuantities[sectorId]?.[ticketTypeId] || 0;
  };

  const calculatePrice = (basePrice: number, ticketType: any) => {
    const ticketPrice = basePrice * ticketType.multiplier;
    const fees = ticketPrice * ticketType.fees;
    return { ticketPrice, fees, total: ticketPrice + fees };
  };

  const formatPrice = (price: number) => {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
  };

  const clearSelection = () => {
    setSelectedSector(null);
    setTicketQuantities({});
    // Scroll suave para o topo quando limpar a seleção
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Calcular totais gerais
  const calculateTotals = () => {
    let totalTicketPrice = 0;
    let totalFees = 0;
    let totalQuantity = 0;

    Object.entries(ticketQuantities).forEach(([sectorId, sectorTickets]) => {
      const sector = sectors.find(s => s.id === sectorId);
      if (!sector) return;

      Object.entries(sectorTickets).forEach(([ticketTypeId, quantity]) => {
        const ticketType = ticketTypes.find(t => t.id === ticketTypeId);
        if (!ticketType || quantity === 0) return;

        const pricing = calculatePrice(sector.basePrice, ticketType);
        totalTicketPrice += pricing.ticketPrice * quantity;
        totalFees += pricing.fees * quantity;
        totalQuantity += quantity;
      });
    });

    return { totalTicketPrice, totalFees, totalQuantity };
  };

  const { totalTicketPrice, totalFees, totalQuantity } = calculateTotals();
  const hasTickets = totalQuantity > 0;

  const handleContinue = () => {
    // Track initiate checkout com valor real
    trackInitiateCheckout(totalTicketPrice + totalFees, totalQuantity);
    
    // Track Google Ads begin checkout
    const selectedSectors = Object.keys(ticketQuantities).filter(sectorId => 
      Object.values(ticketQuantities[sectorId] || {}).some(qty => qty > 0)
    );
    trackGoogleAdsBeginCheckout(totalTicketPrice + totalFees, selectedSectors);
    
    // Salvar dados da compra selecionada
    const selectedTicketData = Object.entries(ticketQuantities).find(([sectorId, sectorTickets]) => {
      return Object.values(sectorTickets).some(quantity => quantity > 0);
    });

    if (selectedTicketData) {
      const [sectorId, sectorTickets] = selectedTicketData;
      const sector = sectors.find(s => s.id === sectorId);
      const selectedTicketType = Object.entries(sectorTickets).find(([_, quantity]) => quantity > 0);
      
      if (sector && selectedTicketType) {
        const [ticketTypeId, quantity] = selectedTicketType;
        const ticketType = ticketTypes.find(t => t.id === ticketTypeId);
        
        if (ticketType) {
          const pricing = calculatePrice(sector.basePrice, ticketType);
          
          PurchaseDataService.savePurchaseData({
            city: city || 'sao-paulo',
            sector: sector.name,
            ticketType: ticketType.name,
            quantity: quantity,
            price: pricing.ticketPrice,
            fees: pricing.fees,
            total: pricing.total,
            customerName: '',
            customerEmail: '',
            customerDocument: '',
            customerPhone: '',
            customerBirthDate: ''
          });
        }
      }
    }

    // Navegar para a página de seguro
    navigate(`/ingressos/${city}/seguro`);
  };

  // Componente para exibir imagem do estádio
  const StadiumImageMap = () => (
    <div className="relative w-full h-full flex items-center justify-center p-4 overflow-auto">
      <div 
        className="relative transition-transform duration-200 min-w-0"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <img 
          src={currentCity.mapImage}
          alt={`Mapa do ${currentCity.venue}`}
          className="w-full max-w-none lg:max-w-4xl rounded-lg shadow-lg"
          style={{ 
            minWidth: '300px',
            maxWidth: window.innerWidth < 1024 ? '800px' : '1024px'
          }}
        />
      </div>
    </div>
  );

  // Componente para lista de setores
  const SectorsList = () => (
    <div className="bg-white flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Selecionar valor</h2>
        {selectedSector && (
          <button 
            onClick={clearSelection}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Limpar seleção
          </button>
        )}
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col">
        {!selectedSector ? (
          <div className="flex-1 overflow-y-auto">
            {sectors.map((sector) => (
              <div 
                key={sector.id}
                className="relative border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => handleSectorClick(sector.id)}
              >
                {/* Barra colorida no lado esquerdo */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{ backgroundColor: sector.color }}
                ></div>
                
                <div className="p-4 pl-6">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 mb-1">
                      {sector.name}
                    </h3>
                    <p className="text-xs text-gray-600 mb-1">
                      A partir de {formatPrice(sector.basePrice * 0.5)}
                    </p>
                    <div className="flex items-center text-xs text-gray-500">
                      <div className="w-3 h-3 mr-1">
                        <svg viewBox="0 0 12 12" className="w-full h-full">
                          <rect x="1" y="1" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1"/>
                          <rect x="3" y="3" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="1"/>
                        </svg>
                      </div>
                      <span>{sector.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              {/* Setor selecionado */}
              {(() => {
                const sector = sectors.find(s => s.id === selectedSector);
                if (!sector) return null;
                
                return (
                  <div className="p-4 border-b border-gray-200 bg-blue-50">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-sm flex-shrink-0"
                        style={{ backgroundColor: sector.color }}
                      ></div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{sector.name}</h3>
                        <p className="text-xs text-gray-600">{sector.status}</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
              
              {/* Opções de ingressos */}
              {ticketTypes.map((ticketType) => {
                const sector = sectors.find(s => s.id === selectedSector);
                if (!sector) return null;
                
                const pricing = calculatePrice(sector.basePrice, ticketType);
                const quantity = getTicketQuantity(selectedSector, ticketType.id);
                
                return (
                  <div key={ticketType.id} className="p-4 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 mb-1">
                          {ticketType.name}
                        </h4>
                        <p className="text-xs text-gray-600">
                          {formatPrice(pricing.ticketPrice)} + {formatPrice(pricing.fees)}
                        </p>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-sm font-bold text-gray-900">
                          {formatPrice(pricing.total)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => updateTicketQuantity(selectedSector, ticketType.id, quantity - 1)}
                          disabled={quantity === 0}
                          className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-medium text-sm">{quantity}</span>
                        <button 
                          onClick={() => updateTicketQuantity(selectedSector, ticketType.id, quantity + 1)}
                          disabled={quantity >= 8}
                          className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total e Botão Continuar - Fixo na parte inferior */}
            {hasTickets && (
              <div className="border-t border-gray-200 bg-white">
                {/* Total */}
                <div className="p-4 text-center">
                  <div className="text-sm font-medium text-gray-900">
                    Total {formatPrice(totalTicketPrice)} + {formatPrice(totalFees)}
                  </div>
                </div>
                
                {/* Botão Continuar */}
                <div className="p-4 pt-0">
                  <button 
                    onClick={handleContinue}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded font-medium hover:bg-blue-700 transition-colors"
                  >
                    Continuar
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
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
              <h1 className="text-xs lg:text-sm font-medium truncate">{currentCity.eventTitle}</h1>
              <p className="text-xs text-blue-200 truncate">{currentCity.eventSubtitle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Flex grow para ocupar espaço disponível */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Map Section */}
        <div className="flex-1 relative bg-gray-200 min-h-[50vh] lg:min-h-0">
          {/* Map Controls */}
          <div className="absolute top-2 lg:top-4 left-2 lg:left-4 z-10 flex flex-col space-y-1 lg:space-y-2">
            <button 
              onClick={handleZoomIn}
              className="w-8 h-8 lg:w-10 lg:h-10 bg-white border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50 shadow-sm"
            >
              <Plus className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600" />
            </button>
            <button 
              onClick={handleZoomOut}
              className="w-8 h-8 lg:w-10 lg:h-10 bg-white border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50 shadow-sm"
            >
              <Minus className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600" />
            </button>
            <button 
              onClick={handleReset}
              className="w-8 h-8 lg:w-10 lg:h-10 bg-white border border-gray-300 rounded flex items-center justify-center hover:bg-gray-50 shadow-sm"
            >
              <RotateCcw className="w-4 h-4 lg:w-5 lg:h-5 text-gray-600" />
            </button>
          </div>

          {/* Stadium Map */}
          <StadiumImageMap />

          {/* Map Reference */}
          <div className="absolute bottom-2 lg:bottom-4 left-2 lg:left-4 text-xs text-gray-600 bg-white px-2 py-1 rounded shadow-sm">
            Mapa referencial
          </div>

          {/* Legend Button */}
          <div className="absolute bottom-2 lg:bottom-4 right-2 lg:right-4">
            <button className="bg-white border border-gray-300 rounded px-3 lg:px-4 py-1 lg:py-2 text-xs lg:text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center space-x-1 lg:space-x-2 shadow-sm">
              <span>Legenda</span>
              <ChevronDown className="w-3 h-3 lg:w-4 lg:h-4" />
            </button>
          </div>
        </div>

        {/* Sectors Section - Mobile: embaixo do mapa, Desktop: sidebar */}
        <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col min-h-[50vh] lg:min-h-0">
          <SectorsList />
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TicketMapPage;