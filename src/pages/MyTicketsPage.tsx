import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket as TicketIcon, Search, Filter, Calendar, MapPin } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { TicketService } from '../services/ticketService';
import { Ticket } from '../types/ticket';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent, trackSearch } from '../utils/metaPixelEvents';

const MyTicketsPage = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState<Ticket[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const formatPrice = (price: number) => {
    return `R$ ${price.toFixed(2).replace('.', ',')}`;
  };

  const getCityDisplayName = (city: string) => {
    const cityNames = {
      'belo-horizonte': 'Belo Horizonte',
      'brasilia': 'Brasília',
      'sao-paulo': 'São Paulo'
    };
    return cityNames[city as keyof typeof cityNames] || city;
  };

  const handleSearch = async () => {
    if (!searchEmail.trim()) {
      setError('Por favor, digite um email válido');
      return;
    }

    // Track search event
    trackSearch(searchEmail.trim());

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const userTickets = await TicketService.getTicketsByEmail(searchEmail.trim());
      setSearchResults(userTickets);
      setTickets(userTickets);
    } catch (err) {
      setError('Erro ao buscar ingressos. Tente novamente.');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  useEffect(() => {
    // Scroll para o topo quando a página carrega
    window.scrollTo(0, 0);
    
    // Track page view
    trackViewContent('My Tickets', 'Account');
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <MetaPixel />
      <Header />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Desktop Banner */}
        <img
          src="https://cdn.getcrowder.com/images/c1475e82-9477-4e61-8400-f1be6e89c62c-friastm1920x720home.gif"
          alt="Imagine Dragons LOOM World Tour"
          className="w-full h-auto aspect-[1920/720] object-cover hidden md:block"
        />
        
        {/* Mobile Banner - Proporção 16:9 otimizada para mobile */}
        <div className="block md:hidden relative w-full" style={{ paddingBottom: '56.25%' }}>
          <img
            src="https://cdn.getcrowder.com/images/c1475e82-9477-4e61-8400-f1be6e89c62c-friastm1920x720home.gif"
            alt="Imagine Dragons LOOM World Tour"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {/* Search Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-md mx-auto">
            <div className="flex space-x-3">
              <div className="flex-1">
                <input
                  type="email"
                  placeholder="Digite seu email"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Search className="w-5 h-5" />
                <span>Buscar</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Buscando ingressos...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {!loading && !error && tickets.length === 0 && hasSearched && (
          <div className="text-center py-12">
            <TicketIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum ingresso encontrado</h3>
            <p className="text-gray-600">
              Não encontramos ingressos para o email <strong>{searchEmail}</strong>
            </p>
          </div>
        )}

        {!loading && !error && !hasSearched && (
          <div className="text-center py-12">
            <TicketIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Digite seu email</h3>
            <p className="text-gray-600">
              Para visualizar seus ingressos, digite o email usado na compra
            </p>
          </div>
        )}

        {/* Tickets Grid */}
        {tickets.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {tickets.length} ingresso{tickets.length > 1 ? 's' : ''} encontrado{tickets.length > 1 ? 's' : ''}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tickets.map((ticket) => (
                <Link
                  key={ticket.id}
                  to={`/ingresso/${ticket.ticket_code}`}
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
                >
                  {/* Event Image */}
                  {ticket.event_image && (
                    <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600 relative overflow-hidden">
                      <img 
                        src={ticket.event_image}
                        alt={ticket.event_name}
                        className="w-full h-full object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                      <div className="absolute bottom-2 left-3 text-white">
                        <h3 className="text-sm font-bold">{ticket.event_name}</h3>
                      </div>
                    </div>
                  )}

                  <div className="p-4">
                    {/* Event Info */}
                    <div className="mb-3">
                      <h3 className="font-semibold text-gray-900 mb-1">{ticket.event_name}</h3>
                      <div className="flex items-center text-sm text-gray-600 mb-1">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{ticket.event_date} às {ticket.event_time}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{getCityDisplayName(ticket.city)}</span>
                      </div>
                    </div>

                    {/* Ticket Details */}
                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{ticket.sector_name}</p>
                          <p className="text-xs text-gray-600">{ticket.ticket_type}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900">{formatPrice(ticket.price)}</p>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 font-mono">{ticket.ticket_code}</span>
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          ticket.status === 'ACTIVE' 
                            ? 'bg-green-100 text-green-800' 
                            : ticket.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {ticket.status === 'ACTIVE' ? 'Ativo' : 
                           ticket.status === 'PENDING' ? 'Pendente' : 'Inativo'}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default MyTicketsPage;