import { createClient } from '@supabase/supabase-js';
import { Transaction } from '../types/payment';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export class TransactionService {
  static async createTransaction(transaction: Omit<Transaction, 'id' | 'created_at' | 'updated_at'> & {
    event_city?: string;
    sector_name?: string;
    ticket_type?: string;
    ticket_quantity?: number;
  }): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert([transaction])
      .select()
      .single();

    if (error) {
      throw new Error('Falha ao salvar transação no banco de dados');
    }

    return data;
  }

  static async updateTransactionStatus(
    transactionId: string, 
    status: string, 
    fee?: number, 
    netAmount?: number
  ): Promise<Transaction> {
    const updateData: any = { 
      status, 
      updated_at: new Date().toISOString() 
    };

    if (fee !== undefined) updateData.fee = fee;
    if (netAmount !== undefined) updateData.net_amount = netAmount;

    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('transaction_id', transactionId)
      .select()
      .single();

    if (error) {
      throw new Error('Falha ao atualizar transação no banco de dados');
    }

    return data;
  }

  static async getTransactionByExternalId(externalId: string): Promise<Transaction | null> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('external_id', externalId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error('Falha ao buscar transação no banco de dados');
    }

    return data;
  }

  static async getTransactionByTransactionId(transactionId: string): Promise<Transaction | null> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('transaction_id', transactionId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error('Falha ao buscar transação no banco de dados');
    }

    return data;
  }
}