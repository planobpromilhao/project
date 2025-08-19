import React, { useState } from 'react';
import { Users, Info, CheckCircle, AlertCircle, Shield } from 'lucide-react';

const TicketSelection = () => {
  const [selectedTickets, setSelectedTickets] = useState<{[key: string]: number}>({});

  const ticketTypes = [
    {
      id: 'cadeira-superior',
      name: 'Cadeira Superior',
      price: 180.00,
      fees: 32.40,
      description: 'Setor Cadeira Superior',
      available: 234,
      map: 'Ver no mapa'
    },
    {
      id: 'cadeira-inferior',
      name: 'Cadeira Inferior',
      price: 280.00,
      fees: 50.40,
      description: 'Setor Cadeira Inferior',
      available: 156,
      map: 'Ver no mapa'
    },
    {
      id: 'pista-premium',
      name: 'Pista Premium',
      price: 450.00,
      fees: 81.00,
      description: 'Pista Premium - Em pé',
      available: 89,
      map: 'Ver no mapa'
    },
    {
      id: 'vip',
      name: 'VIP Experience',
      price: 850.00,
      fees: 153.00,
      description: 'Pacote VIP completo com benefícios exclusivos',
      available: 12,
      map: 'Ver no mapa',
      isVip: true
    }
  ];

  const updateTicketCount = (ticketId: string, count: number) => {
    setSelectedTickets(prev => ({
      ...prev,
      [ticketId]: Math.max(0, Math.min(count, 8))
    }));
  };

  const getTotal = () => {
    return ticketTypes.reduce((total, ticket) => {
      const count = selectedTickets[ticket.id] || 0;
      return total + ((ticket.price + ticket.fees) * count);
    }, 0);
  };

  const getTotalTickets = () => {
    return Object.values(selectedTickets).reduce((sum, count) => sum + count, 0);
  };

  return (
    <div className="bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Ingressos</h2>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Ticket List */}
              <div className="lg:col-span-2 space-y-4">
                {ticketTypes.map((ticket) => {
                  const count = selectedTickets[ticket.id] || 0;
                  const isLimited = ticket.available < 50;
                  
                  return (
                    <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{ticket.name}</h3>
                            {ticket.isVip && (
                              <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full font-medium">
                                VIP
                              </span>
                            )}
                            {isLimited && (
                              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">
                                Limitado
                              </span>
                            )}
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{ticket.available} disponíveis</span>
                            <button className="text-blue-600 hover:text-blue-700">
                              {ticket.map}
                            </button>
                          </div>
                        </div>
                        
                        <div className="text-right ml-4">
                          <div className="text-lg font-bold text-gray-900 mb-1">
                            R$ {(ticket.price + ticket.fees).toFixed(2).replace('.', ',')}
                          </div>
                          <div className="text-xs text-gray-500 mb-3">
                            R$ {ticket.price.toFixed(2).replace('.', ',')} + R$ {ticket.fees.toFixed(2).replace('.', ',')} taxas
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <button 
                              onClick={() => updateTicketCount(ticket.id, count - 1)}
                              disabled={count === 0}
                              className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-medium">{count}</span>
                            <button 
                              onClick={() => updateTicketCount(ticket.id, count + 1)}
                              disabled={count >= 8}
                              className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
                  <h3 className="font-semibold text-gray-900 mb-4">Resumo do pedido</h3>
                  
                  {getTotalTickets() === 0 ? (
                    <p className="text-gray-500 text-center py-8">Selecione seus ingressos</p>
                  ) : (
                    <>
                      <div className="space-y-2 mb-4">
                        {ticketTypes.map((ticket) => {
                          const count = selectedTickets[ticket.id] || 0;
                          if (count === 0) return null;
                          
                          return (
                            <div key={ticket.id} className="flex justify-between text-sm">
                              <span>{ticket.name} x{count}</span>
                              <span>R$ {((ticket.price + ticket.fees) * count).toFixed(2).replace('.', ',')}</span>
                            </div>
                          );
                        })}
                      </div>
                      
                      <div className="border-t border-gray-200 pt-4 mb-6">
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total</span>
                          <span>R$ {getTotal().toFixed(2).replace('.', ',')}</span>
                        </div>
                      </div>
                      
                      <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors mb-4">
                        Continuar
                      </button>
                    </>
                  )}
                  
                  <div className="flex items-center space-x-2 text-xs text-gray-600">
                    <Shield className="h-4 w-4" />
                    <span>Compra 100% segura e garantida</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketSelection;