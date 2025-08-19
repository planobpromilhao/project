import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Download, Share2, MoreHorizontal, MapPin, Calendar, Clock } from 'lucide-react';
import { TicketService } from '../services/ticketService';
import { Ticket } from '../types/ticket';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent } from '../utils/metaPixelEvents';

const TicketViewPage = () => {
  const { ticketCode } = useParams();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [qrCodeImage, setQrCodeImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Scroll para o topo quando a página carrega
    window.scrollTo(0, 0);
    
    // Track page view
    trackViewContent(`Ticket View - ${ticketCode}`, 'Ticket');
    
    const loadTicket = async () => {
      if (!ticketCode) {
        setError('Código do ingresso não encontrado');
        setLoading(false);
        return;
      }

      try {
        const ticketData = await TicketService.getTicketByCode(ticketCode);
        
        if (!ticketData) {
          setError('Ingresso não encontrado');
          setLoading(false);
          return;
        }

        setTicket(ticketData);
        
        // Gerar QR Code
        const qrImage = await TicketService.generateQRCodeImage(ticketData.qr_code_data);
        setQrCodeImage(qrImage);
        
      } catch (err) {
        setError('Erro ao carregar ingresso');
      } finally {
        setLoading(false);
      }
    };

    loadTicket();
  }, [ticketCode]);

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

  const getDoorsTime = (city: string) => {
    return '19:00'; // Horário padrão de abertura dos portões
  };

  const downloadTicket = async () => {
    if (!ticket || !qrCodeImage) return;

    try {
      // Criar canvas para desenhar o ingresso
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Definir dimensões do ingresso (proporção similar ao design)
      const width = 400;
      const height = 600;
      canvas.width = width;
      canvas.height = height;

      // Fundo branco
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Header com imagem do evento (gradiente rosa/roxo)
      const gradient = ctx.createLinearGradient(0, 0, width, 120);
      gradient.addColorStop(0, '#e91e63');
      gradient.addColorStop(1, '#9c27b0');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, 120);

      // Texto do evento no header
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('Imagine Dragons: LOOM World Tour', 20, 40);
      
      ctx.font = '14px Arial';
      ctx.fillText(getCityDisplayName(ticket.city), 20, 65);

      // QR Code
      const qrImg = new Image();
      qrImg.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        qrImg.onload = () => {
          // Desenhar QR Code no lado esquerdo
          ctx.drawImage(qrImg, 20, 150, 120, 120);
          resolve(true);
        };
        qrImg.onerror = reject;
        qrImg.src = qrCodeImage;
      });

      // Nome do comprador (acima do setor)
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(ticket.buyer_name, 160, 170);

      // Informações do setor (mais para baixo)
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('SETOR', 160, 200);
      
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 14px Arial';
      ctx.fillText(ticket.sector_name, 160, 220);

      // Status "Ativo"
      if (ticket.status === 'ACTIVE') {
        ctx.fillStyle = '#4caf50';
        ctx.font = 'bold 12px Arial';
        ctx.fillText('Ativo', 160, 240);
      }

      // Linha separadora
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, 270);
      ctx.lineTo(380, 270);
      ctx.stroke();

      // Informações do evento
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.textAlign = 'left';
      
      // Seção
      ctx.fillText('SEÇÃO', 20, 300);
      ctx.fillStyle = '#000000';
      ctx.font = '12px Arial';
      ctx.fillText('-', 20, 320);

      // Fileira
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.fillText('FILEIRA', 200, 300);
      ctx.fillStyle = '#000000';
      ctx.font = '12px Arial';
      ctx.fillText('Não numerado', 200, 320);

      // Abertura
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.fillText('ABERTURA', 20, 350);
      ctx.fillStyle = '#000000';
      ctx.font = '12px Arial';
      ctx.fillText('19:30', 20, 370);

      // Evento
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.fillText('EVENTO', 200, 350);
      ctx.fillStyle = '#000000';
      ctx.font = '12px Arial';
      ctx.fillText(ticket.event_time, 200, 370);

      // Local do evento
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.fillText('LOCAL', 20, 410);
      ctx.fillStyle = '#000000';
      ctx.font = '12px Arial';
      ctx.fillText(ticket.venue_name, 20, 430);

      // Data
      ctx.fillStyle = '#666666';
      ctx.font = '10px Arial';
      ctx.fillText('DATA', 20, 460);
      ctx.fillStyle = '#000000';
      ctx.font = '12px Arial';
      ctx.fillText(ticket.event_date, 20, 480);

      // Código do ingresso (pequeno, no final)
      ctx.fillStyle = '#999999';
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ticket.ticket_code, width / 2, 550);

      // Converter canvas para blob e fazer download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `ingresso-${ticket.ticket_code}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }, 'image/png');

    } catch (error) {
      alert('Erro ao gerar download do ingresso. Tente novamente.');
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Carregando ingresso...</p>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-xl mb-4">{error || 'Ingresso não encontrado'}</p>
          <button 
            onClick={() => window.history.back()}
            className="text-blue-400 hover:text-blue-300"
          >
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <MetaPixel />
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => window.history.back()}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-lg font-medium">{ticket.event_name}</h1>
            <p className="text-sm text-gray-400">
              {ticket.event_date} - {getCityDisplayName(ticket.city)}
            </p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-white">
          <MoreHorizontal className="w-6 h-6" />
        </button>
      </div>

      {/* Ticket Content */}
      <div className="p-4">
        {/* Main Ticket Card */}
        <div className="bg-white rounded-lg overflow-hidden shadow-lg mb-6">
          {/* Event Image Header */}
          {ticket.event_image && (
            <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600 relative overflow-hidden">
              <img 
                src={ticket.event_image}
                alt={ticket.event_name}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              <div className="absolute bottom-4 left-4 text-white">
                <h2 className="text-lg font-bold">{ticket.event_name}</h2>
                <p className="text-sm opacity-90">{getCityDisplayName(ticket.city)}</p>
              </div>
            </div>
          )}

          {/* Ticket Header with Ticketmaster branding */}
          {/* QR Code Section */}
          <div className="bg-gray-50 p-6 border-b border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-shrink-0 mr-6">
                {qrCodeImage && (
                  <img
                    src={qrCodeImage}
                    alt="QR Code do Ingresso"
                    className="w-40 h-40 border border-gray-300 rounded"
                  />
                )}
              </div>
              <div className="flex-1 text-right">
                {/* Nome do comprador */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-900">{ticket.buyer_name}</p>
                </div>
                
                <div className="mb-4">
                  <p className="text-xs uppercase tracking-wide mb-2 text-gray-600">SETOR</p>
                  <p className="font-semibold text-gray-900 text-base">{ticket.sector_name}</p>
                </div>
                <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${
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

          {/* Ticket Details */}
          <div className="bg-white p-6">
            <div className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-gray-500 uppercase tracking-wide text-xs mb-1">SEÇÃO</p>
                <p className="font-medium text-gray-900">-</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase tracking-wide text-xs mb-1">FILEIRA</p>
                <p className="font-medium text-gray-900">Não numerado</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase tracking-wide text-xs mb-1">ABERTURA</p>
                <p className="font-medium text-gray-900">19:30</p>
              </div>
              <div>
                <p className="text-gray-500 uppercase tracking-wide text-xs mb-1">EVENTO</p>
                <p className="font-medium text-gray-900">{ticket.event_time}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Transfer Button */}
        <button 
          onClick={downloadTicket}
          className="w-full bg-gray-700 text-white py-4 rounded-lg font-medium flex items-center justify-center space-x-2 hover:bg-gray-600 transition-colors mb-6"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
            <polyline points="16,6 12,2 8,6"/>
            <line x1="12" y1="2" x2="12" y2="15"/>
          </svg>
          <span>Transferir</span>
        </button>

        {/* Event Details */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h3 className="font-medium mb-3 flex items-center">
            <MapPin className="w-4 h-4 mr-2" />
            Local do Evento
          </h3>
          <div className="space-y-2 text-sm text-gray-300">
            <div>
              <p className="text-white font-medium">{ticket.venue_name}</p>
              <p className="text-xs">{ticket.venue_address}</p>
            </div>
          </div>
        </div>

        {/* Event Schedule */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h3 className="font-medium mb-3 flex items-center">
            <Clock className="w-4 h-4 mr-2" />
            Programação
          </h3>
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex justify-between">
              <span>Abertura dos portões:</span>
              <span className="text-white">{getDoorsTime(ticket.city)}</span>
            </div>
            <div className="flex justify-between">
              <span>Início do show:</span>
              <span className="text-white">{ticket.event_time}</span>
            </div>
            <div className="flex justify-between">
              <span>Data:</span>
              <span className="text-white">{ticket.event_date}</span>
            </div>
          </div>
        </div>

        {/* Buyer Info */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="font-medium mb-3">Informações do Comprador</h3>
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex justify-between">
              <span>Nome:</span>
              <span className="text-white">{ticket.buyer_name}</span>
            </div>
            <div className="flex justify-between">
              <span>Email:</span>
              <span className="text-white text-xs">{ticket.buyer_email}</span>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div className="mt-6 p-4 bg-yellow-900 bg-opacity-50 border border-yellow-600 rounded-lg">
          <p className="text-yellow-200 text-sm">
            <strong>Importante:</strong> Este QR Code é único e pessoal. Não compartilhe com terceiros. 
            Apresente este ingresso na entrada do evento junto com um documento de identidade.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TicketViewPage;