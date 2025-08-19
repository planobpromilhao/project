import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Webhook-Signature",
};

interface WiteTecWebhookPayload {
  id: string;
  order_id: string;
  status: 'pending' | 'paid' | 'expired' | 'cancelled';
  amount: number;
  paid_at?: string;
  external_id?: string;
  customer?: {
    name: string;
    email: string;
    document: string;
  };
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    console.log('🔄 Webhook WiteTEC recebido');

    // Verificar se é uma requisição POST
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Método não permitido' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Obter dados do webhook
    const rawBody = await req.text();
    console.log('📦 Dados recebidos:', rawBody);

    let webhookData: WiteTecWebhookPayload;
    try {
      webhookData = JSON.parse(rawBody);
    } catch (parseError) {
      console.error('❌ Erro ao fazer parse do JSON:', parseError);
      return new Response(
        JSON.stringify({ error: 'JSON inválido' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
    
    console.log('✅ Dados do webhook parseados:', webhookData);

    // Validar dados obrigatórios
    if (!webhookData.id || !webhookData.status) {
      console.error('❌ Dados obrigatórios ausentes');
      return new Response(
        JSON.stringify({ error: 'Dados obrigatórios ausentes (id, status)' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Inicializar cliente Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('❌ Configuração do Supabase não encontrada');
      return new Response(
        JSON.stringify({ error: 'Configuração do servidor inválida' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Buscar transação existente pelo transaction_id (que é o id da WiteTEC)
    const { data: existingTransaction, error: findError } = await supabase
      .from('transactions')
      .select('*')
      .eq('transaction_id', webhookData.id)
      .single();

    if (findError && findError.code !== 'PGRST116') {
      console.error('❌ Erro ao buscar transação:', findError);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar transação' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!existingTransaction) {
      console.error('❌ Transação não encontrada:', webhookData.id);
      return new Response(
        JSON.stringify({ error: 'Transação não encontrada' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('✅ Transação encontrada:', existingTransaction.id);

    // Mapear status da WiteTEC para nosso sistema
    const statusMap: { [key: string]: string } = {
      'pending': 'PENDING',
      'paid': 'COMPLETED',
      'expired': 'EXPIRED',
      'cancelled': 'CANCELLED'
    };

    const newStatus = statusMap[webhookData.status] || 'PENDING';

    // Preparar dados para atualização
    const updateData: any = { 
      status: newStatus,
      updated_at: new Date().toISOString() 
    };

    // Atualizar status da transação no banco de dados
    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('transaction_id', webhookData.id)
      .select()
      .single();

    if (error) {
      console.error('❌ Erro ao atualizar transação:', error);
      return new Response(
        JSON.stringify({ error: 'Erro ao atualizar transação' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('✅ Transação atualizada:', data);

    // Processar pagamento confirmado
    if (webhookData.status === 'paid') {
      console.log('💰 Processando pagamento confirmado');
      
      // Buscar ingressos relacionados à transação
      const { data: tickets, error: ticketsError } = await supabase
        .from('tickets')
        .select('*')
        .eq('transaction_id', webhookData.id);

      if (!ticketsError && tickets && tickets.length > 0) {
        console.log(`🎫 Encontrados ${tickets.length} ingressos para ativar`);
        
        // Atualizar status dos ingressos para ACTIVE
        const { error: updateTicketsError } = await supabase
          .from('tickets')
          .update({ 
            status: 'ACTIVE',
            updated_at: new Date().toISOString()
          })
          .eq('transaction_id', webhookData.id);

        if (updateTicketsError) {
          console.error('❌ Erro ao ativar ingressos:', updateTicketsError);
        } else {
          console.log('✅ Ingressos ativados com sucesso');
        }
        
      } else {
        console.log('⚠️ Nenhum ingresso encontrado para esta transação');
      }
    } else if (webhookData.status === 'expired' || webhookData.status === 'cancelled') {
      console.log('❌ Processando pagamento cancelado/expirado');
      
      // Cancelar ingressos se existirem
      const { error: cancelTicketsError } = await supabase
        .from('tickets')
        .update({ 
          status: 'CANCELLED',
          updated_at: new Date().toISOString()
        })
        .eq('transaction_id', webhookData.id);

      if (cancelTicketsError) {
        console.error('❌ Erro ao cancelar ingressos:', cancelTicketsError);
      } else {
        console.log('✅ Ingressos cancelados com sucesso');
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Webhook processado com sucesso',
        transaction_id: webhookData.id,
        status: newStatus,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('❌ Erro interno no webhook:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});