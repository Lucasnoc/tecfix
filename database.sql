-- ==========================================
-- SCRIPT DE INICIALIZAÇÃO DO BANCO DE DADOS
-- Projeto: TecFix
-- ==========================================

-- 1. Criação das Tabelas

CREATE TABLE clientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT,
  telefone TEXT,
  cep TEXT,
  uf TEXT,
  cidade TEXT,
  bairro TEXT,
  logradouro TEXT,
  endereco TEXT, -- Campo geral de fallback
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE ordens_servico (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'Pendente' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE logs_auditoria (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo_entidade TEXT NOT NULL,
  acao TEXT NOT NULL,
  entidade_id UUID NOT NULL,
  cliente_nome TEXT NOT NULL,
  usuario_email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE usuarios_sistema (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'Leitura e Escrita',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- 2. Configuração de Segurança (Row Level Security - RLS)

ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ordens_servico ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs_auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios_sistema ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso total para usuários autenticados da aplicação
CREATE POLICY "policy_clientes" ON clientes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "policy_os" ON ordens_servico FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "policy_logs" ON logs_auditoria FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "policy_usuarios" ON usuarios_sistema FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 3. Inserção de Dados Iniciais (Seed)

-- Cria o usuário administrador inicial da plataforma
INSERT INTO usuarios_sistema (email, role) 
VALUES ('admin@tecfix.com.br', 'Admin')
ON CONFLICT (email) DO NOTHING;