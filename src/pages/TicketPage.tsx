import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '../components/Header';
import Banner from '../components/Banner';
import Footer from '../components/Footer';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent } from '../utils/metaPixelEvents';

const TicketPage = () => {
  const { city } = useParams();

  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Track page view
    trackViewContent(`Ticket Page - ${city}`, 'Event Details');
  }, []);

  const cityData = {
    'belo-horizonte': {
      id: 'bh',
      name: 'BELO HORIZONTE',
      date: '26 de Outubro de 2025',
      venue: 'Estádio Mineirão',
      address: 'Av. Antônio Abrahão Caram, 1001 - São José, Belo Horizonte - MG, 31275-000',
      time: '21:00',
      doors: '16h',
      mapImage: 'https://cdn.getcrowder.com/images/3fbae94b-21cc-4bb5-aa8e-acd78b19d4e1-imaginedragonsmapabh.png',
      eventTitle: 'Imagine Dragons - 26/10/2025 - Belo Horizonte',
      eventSubtitle: '26 de outubro de 2025 às 21:00',
      dayOfWeek: 'domingo'
    },
    'brasilia': {
      id: 'brasilia',
      name: 'BRASÍLIA',
      date: '29 de Outubro de 2025',
      venue: 'Arena BRB Mané Garrincha',
      address: 'Eixo Monumental - SRPN - Asa Norte, Brasília - DF, 70070-701',
      time: '21h',
      doors: '16h',
      mapImage: 'https://cdn.getcrowder.com/images/3ad93e90-61ad-4286-ac87-89f340f8d076-imaginedragonsmapabsb.png',
      eventTitle: 'Imagine Dragons - 29/10/2025 - Brasília',
      eventSubtitle: '29 de outubro de 2025 às 21:00',
      dayOfWeek: 'quarta-feira'
    },
    'sao-paulo': {
      id: 'sp',
      name: 'SÃO PAULO',
      date: '31 de Outubro de 2025',
      venue: 'Estádio do Morumbis',
      address: 'Praça Roberto Gomes Pedrosa, 1 - Morumbi, São Paulo - SP, 05653-070',
      time: '21h',
      doors: '16h',
      mapImage: 'https://cdn.getcrowder.com/images/b2870b87-73c2-4ce8-81aa-b830a155e2c8-imaginedragonsmapasp.png',
      eventTitle: 'Imagine Dragons - 31/10/2025 - São Paulo',
      eventSubtitle: '31 de outubro de 2025 às 21:00',
      dayOfWeek: 'sexta-feira'
    }
  };

  const currentCity = cityData[city as keyof typeof cityData];

  if (!currentCity) {
    return <div>Cidade não encontrada</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <MetaPixel />
      <Header />
      <Banner />
      
      {/* Event Selection Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <div className="bg-gray-100 border border-gray-300 rounded px-4 py-3 text-sm text-gray-700">
                <span className="font-medium">{currentCity.eventTitle}</span>
                <span className="ml-2 text-gray-500">- {currentCity.eventSubtitle}</span>
              </div>
            </div>
            <Link 
              to={`/ingressos/${city}/mapa`}
              className="bg-blue-600 text-white px-8 py-3 rounded font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap text-center"
            >
              Ingressos
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            
            {/* Event Details */}
            <div className="mb-8">
              <h1 className="text-xl font-bold mb-6" style={{ color: '#555555' }}>{currentCity.name}</h1>
              
              <div className="space-y-2 text-gray-700 text-sm">
                <p><span className="font-semibold">Apresentação:</span> {currentCity.date.replace('de Outubro de 2025', '/10/2025')} ({currentCity.dayOfWeek})</p>
                <p><span className="font-semibold">Abertura dos portões:</span> {currentCity.doors}</p>
                <p><span className="font-semibold">Horário do show:</span> {currentCity.time}</p>
                <p><span className="font-semibold">Local:</span> {currentCity.venue}</p>
                <p><span className="font-semibold">Endereço:</span> {currentCity.address}</p>
                <p><span className="font-semibold">Classificação:</span> 16 anos. De 5 a 15 anos, apenas acompanhados dos pais ou responsáveis legais. *Sujeito a alteração por Decisão Judicial.</p>
              </div>
            </div>

            {/* Stadium Map - Aligned with text, no box */}
            <div className="mb-8">
              <img 
                src={currentCity.mapImage}
                alt={`Mapa do ${currentCity.venue}`}
                className="w-full max-w-3xl"
              />
            </div>

            {/* VIP Packages */}
            <div className="mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: '#555555' }}>PACOTES VIP:</h2>
              
              {/* Pacote Entrada Antecipada */}
              <div className="mb-6">
                <h3 className="text-base font-bold mb-3" style={{ color: '#555555' }}>PACOTE ENTRADA ANTECIPADA:</h3>
                
                <div className="mb-3 text-sm text-gray-700">
                  <p className="mb-1"><span className="font-semibold">Inteira:</span> R$ 1.800,00 (ingresso) + R$ 1.301,84 (serviço) + R$ 620,37 (taxa) = R$ 3.722,21</p>
                  <p><span className="font-semibold">Meia-Entrada:</span> R$ 900,00 (ingresso) + R$ 1.301,84 (serviço) + R$ 440,37 (taxa) = R$ 2.642,21</p>
                </div>

                <div className="text-sm text-gray-700 mb-4">
                  <p>• Um (1) ingresso PIT A</p>
                  <p>• Brinde exclusivo da loja oficial do Imagine Dragons</p>
                  <p>• Crachá VIP (laminate)</p>
                  <p>• Acesso antecipado à loja de produtos oficiais antes da abertura dos portões</p>
                  <p>• Entrada antecipada no local do show</p>
                  <p>• Anfitrião da experiência VIP no local</p>
                </div>
              </div>

              {/* VIP Area Experience */}
              <div className="mb-6">
                <h3 className="text-base font-bold mb-3" style={{ color: '#555555' }}>VIP AREA EXPERIENCE</h3>
                
                <div className="mb-3 text-sm text-gray-700">
                  <p className="mb-1"><span className="font-semibold">Inteira:</span> R$ 1.800,00 (ingresso) + R$ 3.905,53 (serviço) + R$ 1.141,11 (taxa) = R$ 6.846,64</p>
                  <p><span className="font-semibold">Meia-Entrada:</span> R$ 900,00 (ingresso) + R$ 3.905,53 (serviço) + R$ 961,11 (taxa) = R$ 5.766,64</p>
                </div>

                <div className="text-sm text-gray-700 mb-3">
                  <p>• Um (1) ingresso PIT A</p>
                  <p>• Pôster exclusivo da turnê, criado especialmente para os pacotes VIP</p>
                  <p>• Brinde exclusivo da loja oficial do Imagine Dragons</p>
                  <p>• Crachá VIP (laminate)</p>
                  <p>• Acesso antecipado à loja de produtos oficiais antes da abertura dos portões</p>
                  <p>• Entrada antecipada no local do show</p>
                  <p>• Anfitrião da experiência VIP no local</p>
                </div>

                <div className="text-xs text-gray-600 italic">
                  <p>*As leis locais sobre consumo de álcool se aplicam</p>
                  <p><span className="font-semibold">Observação:</span> A experiência <span className="font-semibold">NÃO inclui</span> participação da banda</p>
                </div>
              </div>

              {/* Ultimate VIP Experience */}
              <div className="mb-8">
                <h3 className="text-base font-bold mb-3" style={{ color: '#555555' }}>ULTIMATE VIP EXPERIENCE</h3>
                
                <div className="mb-3 text-sm text-gray-700">
                  <p className="mb-1"><span className="font-semibold">Inteira:</span> R$ 1.800,00 (ingresso) + R$ 34.715,86 (serviço) + R$ 7.303,17 (taxa) = R$ 43.819,03</p>
                  <p><span className="font-semibold">Meia-Entrada:</span> R$ 900,00 (ingresso) + R$ 34.715,86 (serviço) + R$ 7.123,17 (taxa) = R$ 42.739,03</p>
                </div>

                <div className="text-sm text-gray-700 mb-3">
                  <p>• Um (1) ingresso PIT A</p>
                  <p>• Uma guitarra utilizada no palco por um dos integrantes do Imagine Dragons naquela noite e autografada por todos os integrantes do Imagine Dragons.</p>
                  <p>• Foto no palco onde o Imagine Dragons se apresentará mais tarde</p>
                  <p>• Pôster exclusivo da turnê, criado especialmente para os pacotes VIP</p>
                  <p>• Brinde exclusivo da loja oficial do Imagine Dragons</p>
                  <p>• Crachá VIP (laminate)</p>
                  <p>• Acesso antecipado à loja de produtos oficiais antes da abertura dos portões</p>
                  <p>• Entrada antecipada no local do show</p>
                  <p>• Anfitrião da experiência VIP no local</p>
                </div>

                <div className="text-xs text-gray-600 italic">
                  <p>*As leis locais sobre consumo de álcool se aplicam</p>
                  <p><span className="font-semibold">Observação:</span> A experiência <span className="font-semibold">NÃO inclui</span> participação da banda</p>
                </div>
              </div>
            </div>

            {/* Capacity Table */}
            <div className="mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: '#555555' }}>CAPACIDADE TOTAL:</h2>
              
              <div className="overflow-x-auto">
                <table className="border-collapse text-xs w-auto">
                  <thead>
                    <tr>
                      <th className="border border-gray-400 px-2 py-1 text-left font-bold bg-gray-200 text-gray-800 text-xs">SETOR</th>
                      <th className="border border-gray-400 px-2 py-1 text-left font-bold bg-gray-200 text-gray-800 text-xs">CAPACIDADE</th>
                      <th className="border border-gray-400 px-2 py-1 text-left font-bold bg-gray-200 text-gray-800 text-xs">MEIA-ENTRADA*</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">PIT A</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">200</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">80</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">ULTIMATE VIP EXPERIENCE</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">2</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">1</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">VIP AREA EXPERIENCE</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">98</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">39</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">PACOTE ENTRADA ANTECIPADA</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">600</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">240</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">PIT B</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">1.000</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">400</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">PISTA PREMIUM</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">7.245</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">2.898</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">PISTA</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">10.079</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">4.032</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">CADEIRA INFERIOR ROXA</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">2.412</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">965</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">CADEIRA INFERIOR</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">10.718</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">4.287</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">CADEIRA SUPERIOR</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">24.549</td>
                      <td className="border border-gray-400 px-2 py-1 bg-white text-xs">9.820</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <p className="text-xs text-gray-600 mt-3">*Cota de ingressos do tipo meia-entrada, limitada a 40% da capacidade, conforme a Lei Federal n.º 12.933/2013. Idosos não fazem parte destes números e não estão submetidos à limitação, por estarem enquadrados na Lei 10.741/2003.</p>
            </div>

            {/* Additional Information */}
            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <p><span className="font-semibold">Taxa de Serviço Online:</span> 20%</p>
              </div>

              <div>
                <p><span className="font-semibold">Limite de ingressos por CPF:</span> Clientes podem comprar até 08 ingressos sendo 03 meias-entradas.</p>
              </div>

              <div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#555555' }}>PRÉ-VENDA ARTISTA</h3>
                <p><span className="font-semibold">Início das Vendas:</span> 30/06/2025 às 13h em <a href="https://www.ticketmaster.com.br" className="text-blue-600 hover:text-blue-800">www.ticketmaster.com.br</a>. A pré-venda encerra no dia 03/07/2025 às 12h ou enquanto durar estoque.</p>
              </div>

              <div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#555555' }}>MÉTODOS DE PAGAMENTO:</h3>
                <p>Cartões de crédito em até 3x sem juros; de 4 a 8x com juros e Pix</p>
              </div>

              <div>
                <h3 className="text-base font-bold mb-2" style={{ color: '#555555' }}>Outras Informações</h3>
                <div className="space-y-1">
                  <p>Atenção: cada ingresso dá direito a uma entrada única, não sendo possível retornar caso deixe o local do evento.</p>
                  <p>Se você precisar de informações sobre meia-entrada, <a href="#" className="text-blue-600 hover:text-blue-800">acesse esta página</a>.</p>
                  <p>Para auxílio sobre perfil/cadastro, <a href="#" className="text-blue-600 hover:text-blue-800">clique aqui</a>.</p>
                  <p>As informações sobre o processo de compra, estão <a href="#" className="text-blue-600 hover:text-blue-800">neste artigo</a>.</p>
                  <p>Para acessar informações sobre o Ingresso Seguro e a cobertura oferecida, <a href="#" className="text-blue-600 hover:text-blue-800">acesse esta página</a>.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TicketPage;