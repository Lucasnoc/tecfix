import { supabase } from '../supabaseClient';

export async function registerLog(
  tipoEntidade: 'OS' | 'CLIENTE',
  acao: 'Criação' | 'Modificação' | 'Exclusão',
  entidadeId: string,
  clienteNome: string
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    const mappedAcao = acao === 'Criação' ? 'CRIACAO' : acao === 'Modificação' ? 'MODIFICACAO' : 'EXCLUSAO';
    await supabase.from('logs_auditoria').insert([
      {
        tipo_entidade: tipoEntidade,
        acao: mappedAcao,
        entidade_id: entidadeId,
        cliente_nome: clienteNome,
        usuario_email: user?.email || 'sistema'
      }
    ]);
  } catch (error) {
    console.error(error);
  }
}
