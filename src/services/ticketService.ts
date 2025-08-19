import { supabase } from './supabase';
import { Ticket, TicketCreateData } from '../types/ticket';
import QRCode from 'qrcode';

export class TicketService {
  private static getCityData(city: string) {
    const cityData = {
      'belo-horizonte': {
        name: 'Imagine Dragons: LOOM World Tour',
        date: '26/10/2025',
        time: '21:00',
        venue: 'Estádio Mineirão',
        address: 'Av. Antônio Abrahão Caram, 1001 - São José, Belo Horizonte - MG',
        image: 'https://cdn.getcrowder.com/images/50ff65da-22e2-474e-998a-d0fd1eb7fc14-imaginedragons768x768bh-1.gif'
      },
      'brasilia': {
        name: 'Imagine Dragons: LOOM World Tour',
        date: '29/10/2025',
        time: '21:00',
        venue: 'Arena BRB Mané Garrincha',
        address: 'Eixo Monumental - SRPN - Asa Norte, Brasília - DF',
        image: 'https://cdn.getcrowder.com/images/04f83621-3595-40f3-9cad-406df5a4685e-imaginedragons768x768bsb.gif'
      },
      'sao-paulo': {
        name: 'Imagine Dragons: LOOM World Tour',
        date: '31/10/2025',
        time: '21:00',
        venue: 'Estádio do Morumbis',
        address: 'Praça Roberto Gomes Pedrosa, 1 - Morumbi, São Paulo - SP',
        image: 'https://cdn.getcrowder.com/images/34fe6378-7b05-4cd3-beae-96797bb022f9-imaginedragons640x640sp.gif'
      }
    };

    return cityData[city as keyof typeof cityData] || cityData['sao-paulo'];
  }

  static async createTickets(ticketData: TicketCreateData): Promise<Ticket[]> {
    const cityData = this.getCityData(ticketData.event_city);
    const quantity = ticketData.quantity || 1;
    const tickets: Ticket[] = [];

    for (let i = 0; i < quantity; i++) {
      const ticketCode = this.generateTicketCode();
      const qrCodeData = this.generateQRCodeData(ticketCode, ticketData);

      const ticket: Omit<Ticket, 'id' | 'created_at' | 'updated_at'> = {
        transaction_id: ticketData.transaction_id,
        ticket_code: ticketCode,
        event_name: cityData.name,
        event_date: cityData.date,
        event_time: cityData.time,
        venue_name: cityData.venue,
        venue_address: cityData.address,
        city: ticketData.event_city,
        sector_name: ticketData.sector_name,
        ticket_type: ticketData.ticket_type,
        price: ticketData.price,
        buyer_name: ticketData.buyer_name,
        buyer_email: ticketData.buyer_email,
        buyer_document: ticketData.buyer_document,
        qr_code_data: qrCodeData,
        status: 'PENDING', // Inicialmente pendente até confirmação do pagamento
        event_image: cityData.image
      };

      const { data, error } = await supabase
        .from('tickets')
        .insert([ticket])
        .select()
        .single();

      if (error) {
        throw new Error('Falha ao criar ingresso no banco de dados');
      }

      tickets.push(data);
    }

    return tickets;
  }

  static async getTicketsByEmail(email: string): Promise<Ticket[]> {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('buyer_email', email)
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error('Falha ao buscar ingressos no banco de dados');
    }

    return data || [];
  }

  static async getTicketsByTransaction(transactionId: string): Promise<Ticket[]> {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('transaction_id', transactionId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error('Falha ao buscar ingressos no banco de dados');
    }

    return data || [];
  }

  static async getTicketByCode(ticketCode: string): Promise<Ticket | null> {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('ticket_code', ticketCode)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error('Falha ao buscar ingresso no banco de dados');
    }

    return data;
  }

  static async updateTicketStatus(ticketCode: string, status: string): Promise<Ticket> {
    const { data, error } = await supabase
      .from('tickets')
      .update({ 
        status, 
        updated_at: new Date().toISOString() 
      })
      .eq('ticket_code', ticketCode)
      .select()
      .single();

    if (error) {
      throw new Error('Falha ao atualizar status do ingresso');
    }

    return data;
  }

  static async activateTicketsByTransaction(transactionId: string): Promise<void> {
    const { error } = await supabase
      .from('tickets')
      .update({ 
        status: 'ACTIVE',
        updated_at: new Date().toISOString() 
      })
      .eq('transaction_id', transactionId);

    if (error) {
      throw new Error('Falha ao ativar ingressos');
    }
  }

  static async generateQRCodeImage(qrCodeData: string): Promise<string> {
    try {
      return await QRCode.toDataURL(qrCodeData, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    } catch (error) {
      throw new Error('Falha ao gerar QR Code');
    }
  }

  private static generateTicketCode(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TM${timestamp.slice(-6)}${random}`;
  }

  private static generateQRCodeData(ticketCode: string, ticketData: TicketCreateData): string {
    const baseUrl = window.location.origin;
    return `${baseUrl}/ingresso/${ticketCode}`;
  }
}