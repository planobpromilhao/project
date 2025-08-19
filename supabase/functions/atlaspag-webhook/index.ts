import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Webhook-Signature",
};

interface WebhookPayload {
  transaction_id: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'EXPIRED';
  amount: number;
  fee?: number;
  net_amount?: number;
  external_id?: string;
  payment_method?: string;
  paid_at?: string;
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

    let webhookData: WebhookPayload;
    try {
      webhookData = JSON.parse(rawBody);
    } catch (parseError) {
      return new Response(
        JSON.stringify({ error: 'JSON inválido' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
    

    // Validar dados obrigatórios
    if (!webhookData.transaction_id || !webhookData.status) {
      return new Response(
        JSON.stringify({ error: 'Dados obrigatórios ausentes (transaction_id, status)' }),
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
      return new Response(
        JSON.stringify({ error: 'Configuração do servidor inválida' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Buscar transação existente
    const { data: existingTransaction, error: findError } = await supabase
      .from('transactions')
      .select('*')
      .eq('transaction_id', webhookData.transaction_id)
      .single();

    if (findError && findError.code !== 'PGRST116') {
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar transação' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!existingTransaction) {
      return new Response(
        JSON.stringify({ error: 'Transação não encontrada' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }


    // Preparar dados para atualização
    const updateData: any = { 
      status: webhookData.status,
      updated_at: new Date().toISOString() 
    };

    if (webhookData.fee !== undefined) updateData.fee = webhookData.fee;
    if (webhookData.net_amount !== undefined) updateData.net_amount = webhookData.net_amount;

    // Atualizar status da transação no banco de dados
    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('transaction_id', webhookData.transaction_id)
      .select()
      .single();

    if (error) {
      return new Response(
        JSON.stringify({ error: 'Erro ao atualizar transação' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }


    // Processar pagamento confirmado
    if (webhookData.status === 'COMPLETED') {
      
      // Buscar ingressos relacionados à transação
      const { data: tickets, error: ticketsError } = await supabase
        .from('tickets')
        .select('*')
        .eq('transaction_id', webhookData.transaction_id);

      if (!ticketsError && tickets && tickets.length > 0) {
        
        // Atualizar status dos ingressos para ACTIVE
        const { error: updateTicketsError } = await supabase
          .from('tickets')
          .update({ 
            status: 'ACTIVE',
            updated_at: new Date().toISOString()
          })
          .eq('transaction_id', webhookData.transaction_id);

        if (updateTicketsError) {
        } else {
        }
        

      } else {
      }
    } else if (webhookData.status === 'FAILED' || webhookData.status === 'CANCELLED') {
      
      // Cancelar ingressos se existirem
      const { error: cancelTicketsError } = await supabase
        .from('tickets')
        .update({ 
          status: 'CANCELLED',
          updated_at: new Date().toISOString()
        })
        .eq('transaction_id', webhookData.transaction_id);

      if (cancelTicketsError) {
      } else {
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Webhook processado com sucesso',
        transaction_id: webhookData.transaction_id,
        status: webhookData.status,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    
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