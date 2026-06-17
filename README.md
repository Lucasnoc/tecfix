# 🛠️ TecFix - Sistema de Gestão de Ordens de Serviço

O **TecFix** é uma plataforma web responsiva desenvolvida para simplificar e modernizar o gerenciamento de clientes e ordens de serviço (OS) para assistências técnicas. O sistema oferece um painel de controle intuitivo com foco em produtividade, segurança de dados e rastreabilidade através de logs de auditoria automatizados.

Este projeto foi construído com foco em **escalabilidade**, utilizando boas práticas de desenvolvimento como *Server-Side Filtering*, interface *Mobile-First* e segurança a nível de banco de dados (Row Level Security).

Link do projeto na Vercel: https://tecfix.vercel.app/

Acesso para testes - e-mail: admin@tecfix.com.br senha: Tecfix@1234
---

## ✨ Principais Funcionalidades e Telas

O sistema foi desenhado para oferecer uma navegação fluida e uma experiência nativa tanto no Desktop quanto no Mobile.

### 📊 1. Dashboard (Painel de Controle)
Uma visão geral instantânea da saúde do negócio.
* Apresenta KPIs essenciais: Total de Clientes, Total de OS, OS Pendentes, Faturamento Total e Ticket Médio.
* Interface limpa, focada no que realmente importa para a tomada de decisão rápida.

  <img width="1918" height="912" alt="image" src="https://github.com/user-attachments/assets/670aa5ea-6460-45f3-b16f-c73cd4612d76" />


### 📝 2. Gestão de Ordens de Serviço (OS)
O coração do sistema, onde os serviços são acompanhados do início ao fim.
* **Filtros Avançados via API:** Busca por cliente, descrição, status e um seletor de período (Range de Datas) utilizando o `shadcn/ui`. A filtragem ocorre direto no backend para garantir alta performance.
* **UX Inteligente:** Bloqueio de criação de OS caso não existam clientes cadastrados no sistema.
* **Design Responsivo:** Visualização em tabela rica no Desktop e formato de Cards dinâmicos no Mobile.

  <img width="1911" height="897" alt="image" src="https://github.com/user-attachments/assets/a3862fd4-a7a0-41c2-a437-9ca351af3812" />


### 👥 3. Gestão de Clientes
Cadastro completo com validação de dados em tempo real.
* **Formulários Seguros:** Inputs protegidos com Regex para evitar caracteres inválidos (ex: bloqueio de números em nomes e cidades) e máscaras automáticas para telefones.
* **Integração:** Campos de endereço detalhados (CEP, UF, Cidade, Bairro, Logradouro).

  <img width="1915" height="909" alt="image" src="https://github.com/user-attachments/assets/6879761f-7598-4e6e-a030-5236d1c2bec6" />


### ⚙️ 4. Configurações e Logs de Auditoria
Controle total sobre o sistema e rastreabilidade de ações.
* **Gestão de Usuários:** Controle de acesso com distinção de níveis (ex: Admin, Leitura e Escrita).
* **Logs Automatizados:** Cada ação de criação, edição e exclusão de Clientes e OS é registrada automaticamente (Interceptação de CRUD).
* **UI Adaptativa:** No Desktop, os logs são exibidos em uma tabela detalhada. No Mobile, transformam-se em *Accordions* expansíveis para economizar espaço em tela.
<img width="1910" height="906" alt="image" src="https://github.com/user-attachments/assets/f2ae57a2-2131-4862-a73d-38861cb73c23" />

---

## 🚀 Tecnologias e Stack Utilizada

O projeto foi construído com um ecossistema moderno, focado em tipagem estática, componentes reutilizáveis e Backend-as-a-Service (BaaS).

* **Frontend:** React + Vite
* **Linguagem:** TypeScript (Tipagem estática para maior segurança e previsibilidade)
* **Estilização:** Tailwind CSS (Global Dark Mode implementado)
* **Componentes UI:** shadcn/ui + Radix UI + Lucide Icons (Acessibilidade e padronização visual)
* **Manipulação de Datas:** date-fns
* **Backend & Banco de Dados:** Supabase (PostgreSQL)

---

## 🏗️ Arquitetura e Boas Práticas

Durante o desenvolvimento, decisões arquiteturais importantes foram tomadas para elevar o nível do projeto:

* **Server-Side Filtering:** Filtros de pesquisa delegados ao Supabase, evitando o tráfego desnecessário de grandes arrays para o frontend.
* **Row Level Security (RLS):** Regras de segurança configuradas diretamente no banco de dados do Supabase, garantindo que apenas usuários autenticados possam ler, inserir, atualizar ou deletar registros.
* **Mobile-First & Layouts Híbridos:** Uso de técnicas avançadas de Tailwind para alternar a renderização de elementos dependendo do dispositivo (ex: `<table className="hidden md:table">` vs `<div className="md:hidden">` com Cards).
<img width="344" height="712" alt="image" src="https://github.com/user-attachments/assets/ef2b900d-5933-4348-b10d-983224857327" />


* **Normalização de Busca:** Consultas de texto no frontend ignoram acentuação e *case sensitivity* para melhorar a experiência do usuário.
