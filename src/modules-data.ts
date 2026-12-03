import type { Row } from './data';

export type Module = {
  columns: [string, string];
  rows: Row[];
  statuses: string[];
  create?: string;
  textarea?: boolean;
  action?: { label: string; when: string[]; next: string; feedback?: string };
  reverse?: { label: string; when: string[]; next: string };
  prospecting?: boolean;
};

type Sample = [name: string, detail: string, status: string];

function samples(...entries: Sample[]): Row[] {
  return entries.map(([name, detail, status], index) => ({ id: `exemplo-${index + 1}`, name, detail, status }));
}

export const modules: Record<string, Module> = {
  '/app/templates': {
    columns: ['Atalho', 'Mensagem'], statuses: ['Equipe', 'Pessoal'], create: 'Nova resposta', textarea: true,
    rows: samples(
      ['Boas-vindas', 'Olá! Que bom ter você por aqui. Como posso ajudar hoje?', 'Equipe'],
      ['Enviar orçamento', 'Vou preparar o orçamento e retorno por aqui ainda hoje. Qual o melhor e-mail para enviar os detalhes?', 'Equipe'],
      ['Confirmar agenda', 'O horário ficou reservado. Se precisar remarcar, é só me avisar por aqui.', 'Pessoal'],
    ),
  },
  '/app/prospecting': {
    columns: ['Empresa', 'Segmento e cidade'], statuses: ['Disponível', 'No CRM'], prospecting: true,
    rows: samples(
      ['Ateliê Pedra Clara', 'Arquitetura · Curitiba, PR', 'Disponível'],
      ['Linha Viva Interiores', 'Decoração · Londrina, PR', 'Disponível'],
      ['Casa Maré', 'Varejo · Florianópolis, SC', 'Disponível'],
      ['Oficina Pôr do Sol', 'Serviços · Maringá, PR', 'Disponível'],
      ['Vértice Imóveis', 'Imobiliária · Londrina, PR', 'No CRM'],
    ),
  },
  '/app/campaigns': {
    columns: ['Campanha', 'Mensagem e público'], statuses: ['Rascunho', 'Agendada', 'Pausada', 'Simulada'], create: 'Nova campanha', textarea: true,
    rows: samples(
      ['Demonstrações da semana', 'Oi! Temos horários para demonstração esta semana. Quer reservar um? · Novos leads', 'Agendada'],
      ['Retorno de propostas', 'Sua proposta está disponível para revisão. Posso tirar alguma dúvida? · Propostas em aberto', 'Rascunho'],
      ['Treinamento para novos clientes', 'Veja os horários do próximo treinamento. · Clientes', 'Simulada'],
      ['Contatos da feira regional', 'Obrigado pela visita ao nosso estande. Podemos continuar a conversa? · Indicações', 'Simulada'],
      ['Reativação de interessados', 'Você gostaria de retomar a conversa sobre o CRM? · Follow-up', 'Pausada'],
    ),
    action: { label: 'Simular envio', when: ['Rascunho', 'Agendada', 'Pausada'], next: 'Simulada', feedback: 'Envio simulado registrado.' },
    reverse: { label: 'Pausar', when: ['Agendada'], next: 'Pausada' },
  },
  '/app/companies': {
    columns: ['Empresa', 'Segmento'], statuses: ['Lead', 'Cliente'], create: 'Nova empresa',
    rows: samples(['Casa Aurora', 'Decoração e varejo', 'Lead'], ['Vértice Imóveis', 'Imobiliária', 'Lead'], ['Ponto Norte', 'Serviços', 'Cliente']),
  },
  '/app/people': {
    columns: ['Pessoa', 'Cargo e empresa'], statuses: ['Lead', 'Cliente'], create: 'Nova pessoa',
    rows: samples(['Mariana Lopes', 'Gestora comercial · Casa Aurora', 'Lead'], ['Pedro Almeida', 'Corretor · Vértice Imóveis', 'Lead'], ['André Teixeira', 'Diretor · Ponto Norte', 'Cliente']),
  },
  '/app/tasks/planos': {
    columns: ['Plano', 'Sequência de tarefas'], statuses: ['Ativo', 'Pausado'], create: 'Novo plano', textarea: true,
    rows: samples(['Implantação para novos clientes', 'Apresentar o funil, alinhar o treinamento e revisar o primeiro atendimento.', 'Ativo']),
  },
  '/app/products': {
    columns: ['Produto', 'Descrição e preço'], statuses: ['Ativo', 'Arquivado'], create: 'Novo produto',
    rows: samples(['CRM para pequenas equipes', 'Licença de serviço demonstrativa · R$ 490,00', 'Ativo'], ['Kit de atendimento', 'Configuração inicial e materiais · R$ 750,00', 'Ativo']),
  },
  '/app/servicos': {
    columns: ['Serviço', 'Descrição e preço'], statuses: ['Ativo', 'Arquivado'], create: 'Novo serviço',
    rows: samples(['Implantação assistida', 'Parametrização do CRM · R$ 1.800,00', 'Ativo'], ['Treinamento comercial', 'Encontro de duas horas · R$ 650,00', 'Ativo']),
  },
  '/app/proposals': {
    columns: ['Proposta', 'Cliente, valor e escopo'], statuses: ['Rascunho', 'Enviada', 'Aprovada', 'Recusada'], create: 'Nova proposta', textarea: true,
    rows: samples(['Implantação Bossa', 'Isabela Moraes · R$ 7.200,00 · Setup e suporte inicial', 'Enviada'], ['Atendimento Casa Aurora', 'Mariana Lopes · R$ 4.200,00 · CRM para três pessoas', 'Rascunho'], ['Funil Studio Norte', 'João Ribeiro · R$ 4.800,00 · Revisão do processo comercial', 'Enviada'], ['Treinamento Ponto Norte', 'André Teixeira · R$ 2.600,00 · Quatro encontros', 'Aprovada'], ['Agenda Flor de Barro', 'Larissa Campos · R$ 2.900,00 · Agenda compartilhada', 'Rascunho']),
    action: { label: 'Simular envio', when: ['Rascunho'], next: 'Enviada', feedback: 'Envio da proposta registrado na demo.' },
    reverse: { label: 'Aprovar', when: ['Enviada'], next: 'Aprovada' },
  },
  '/app/agenda/lista-de-espera': {
    columns: ['Contato', 'Preferência'], statuses: ['Aguardando', 'Avisado'], create: 'Adicionar à lista',
    rows: samples(['Larissa Campos', 'Demonstração pela manhã', 'Aguardando'], ['Bianca Ferraz', 'Horário na próxima semana', 'Aguardando']),
    action: { label: 'Simular aviso', when: ['Aguardando'], next: 'Avisado' },
  },
  '/app/agenda/avisos': {
    columns: ['Aviso', 'Prazo e canal'], statuses: ['Ativo', 'Pausado'], create: 'Novo aviso',
    rows: samples(['Lembrete de demonstração', '24 horas antes · WhatsApp', 'Ativo'], ['Confirmação de treinamento', '1 hora antes · WhatsApp', 'Ativo']),
  },
  '/app/ai/followups': {
    columns: ['Follow-up', 'Regra ou mensagem'], statuses: ['Ativo', 'Pausado', 'Rascunho'], create: 'Novo follow-up', textarea: true,
    rows: samples(['Retorno de orçamento', 'Se não houver resposta em dois dias, perguntar se há dúvidas sobre o orçamento.', 'Ativo'], ['Confirmação de demonstração', 'Enviar confirmação um dia antes do horário agendado.', 'Pausado']),
    action: { label: 'Ativar', when: ['Pausado', 'Rascunho'], next: 'Ativo' },
    reverse: { label: 'Pausar', when: ['Ativo'], next: 'Pausado' },
  },
  '/app/ai/atendimento': {
    columns: ['Fluxo', 'Gatilho e ação'], statuses: ['Ativo', 'Rascunho'], create: 'Novo fluxo',
    rows: samples(['Triagem inicial', 'Nova conversa → entender a necessidade → distribuir para equipe', 'Ativo'], ['Contato em horário fechado', 'Fora do expediente → informar horário de retorno', 'Rascunho']),
  },
  '/app/ai/routers': {
    columns: ['Roteador', 'Critério de encaminhamento'], statuses: ['Ativo', 'Pausado'], create: 'Novo roteador',
    rows: samples(['Distribuição por canal', 'WhatsApp → Comercial · Webchat → Agenda', 'Ativo']),
  },
  '/app/ai/providers': {
    columns: ['Provedor', 'Uso'], statuses: ['Simulado', 'Pausado'], create: 'Novo provedor simulado',
    rows: samples(['Provedor demonstrativo', 'Atendimento e qualificação', 'Simulado']),
  },
  '/app/ai/knowledge/sources': {
    columns: ['Fonte', 'Conteúdo'], statuses: ['Ativa', 'Rascunho'], create: 'Nova fonte', textarea: true,
    rows: samples(['Perguntas sobre o CRM', 'Informações sobre atendimento, filas e funis.', 'Ativa'], ['Política de agendamento', 'Agendamentos em dias úteis, das 9h às 18h.', 'Ativa']),
  },
  '/app/ai/memory': {
    columns: ['Contato', 'Memória'], statuses: ['Registrada', 'Arquivada'], create: 'Nova memória', textarea: true,
    rows: samples(['Mariana Lopes', 'Equipe de três atendentes, prefere conversar pela manhã.', 'Registrada'], ['Pedro Almeida', 'Quer distribuir os leads entre corretores.', 'Registrada']),
  },
  '/app/ai/skills': {
    columns: ['Skill', 'Função'], statuses: ['Ativa', 'Pausada'], create: 'Nova skill',
    rows: samples(['Consultar horários', 'Apresenta opções fictícias de agenda.', 'Ativa'], ['Qualificar novo contato', 'Registra a necessidade antes de encaminhar à equipe.', 'Ativa']),
  },
  '/app/ai/cases': {
    columns: ['Caso', 'Motivo e contato'], statuses: ['Aguardando', 'Em análise', 'Resolvido'],
    rows: samples(['Orçamento para três atendentes', 'Mariana Lopes · solicitou uma proposta personalizada', 'Aguardando'], ['Disponibilidade de corretores', 'Pedro Almeida · precisa de configuração do funil', 'Em análise']),
    action: { label: 'Resolver', when: ['Aguardando', 'Em análise'], next: 'Resolvido' },
    reverse: { label: 'Reabrir', when: ['Resolvido'], next: 'Aguardando' },
  },
  '/app/ai/inbox': {
    columns: ['Alerta', 'Origem'], statuses: ['Aguardando', 'Resolvido'],
    rows: samples(['Novo caso transferido', 'Assistente comercial · Casa Aurora', 'Aguardando'], ['Contato pediu agendamento', 'Assistente de agenda · Flor de Barro', 'Aguardando']),
    action: { label: 'Marcar como lido', when: ['Aguardando'], next: 'Resolvido' },
  },
  '/app/ai/runs': {
    columns: ['Execução', 'Resultado registrado'], statuses: ['Executada', 'Em revisão'],
    rows: samples(['Triagem de Mariana Lopes', 'Assistente comercial · encaminhou para uma pessoa da equipe', 'Executada'], ['Sugestão de horário', 'Assistente de agenda · aguardando confirmação', 'Em revisão']),
  },
  '/app/ai/usage': {
    columns: ['Agente', 'Volume demonstrativo'], statuses: ['Simulado'],
    rows: samples(['Assistente comercial', '78 respostas · 12 encaminhamentos', 'Simulado'], ['Assistente de agenda', '32 respostas · 7 agendamentos', 'Simulado']),
  },
  '/app/ai/evolution': {
    columns: ['Indicador', 'Últimos sete dias'], statuses: ['Simulado'],
    rows: samples(['Respostas aproveitadas', '88% das sugestões utilizadas pela equipe', 'Simulado'], ['Transferências para humanos', '19 conversas encaminhadas', 'Simulado']),
  },
  '/app/connections': {
    columns: ['Canal', 'Identificação'], statuses: ['Desconectado', 'Conectado'], create: 'Nova conexão simulada',
    rows: samples(['WhatsApp Comercial', '(00) 90000-0201 · Atendimento e vendas', 'Conectado'], ['Instagram', '@estudio-horizonte-demo', 'Conectado'], ['Webchat do site', 'Widget demonstrativo', 'Desconectado']),
    action: { label: 'Simular conexão', when: ['Desconectado'], next: 'Conectado' },
    reverse: { label: 'Desconectar', when: ['Conectado'], next: 'Desconectado' },
  },
  '/app/webhooks': {
    columns: ['Automação', 'Evento e destino fictício'], statuses: ['Ativa', 'Pausada'], create: 'Novo webhook simulado',
    rows: samples(['Negócio ganho', 'Alteração de etapa → integracao.example.com', 'Ativa'], ['Novo contato', 'Contato criado → crm.example.com', 'Pausada']),
    action: { label: 'Ativar', when: ['Pausada'], next: 'Ativa' },
    reverse: { label: 'Pausar', when: ['Ativa'], next: 'Pausada' },
  },
  '/app/integrations/nuvemshop': {
    columns: ['Loja', 'Integração simulada'], statuses: ['Desconectado', 'Conectado'],
    rows: samples(['Loja Aurora', 'Catálogo e pedidos de exemplo', 'Desconectado']),
    action: { label: 'Simular conexão', when: ['Desconectado'], next: 'Conectado' },
    reverse: { label: 'Desconectar', when: ['Conectado'], next: 'Desconectado' },
  },
  '/app/activities': {
    columns: ['Atividade', 'Responsável e horário'], statuses: ['Concluída'],
    rows: samples(['Proposta da Bossa enviada', 'Camila Costa · 09:45', 'Concluída'], ['Novo contato recebido', 'Assistente comercial · 10:28', 'Concluída'], ['Treinamento Ponto Norte vendido', 'Rafael Nunes · 11:12', 'Concluída']),
  },
  '/app/audit': {
    columns: ['Evento', 'Responsável fictício'], statuses: ['Registrado'],
    rows: samples(['Canal comercial configurado', 'Camila Costa · Admin', 'Registrado'], ['Funil Vendas editado', 'Rafael Nunes · Gestor', 'Registrado']),
  },
  '/app/ads/meta': {
    columns: ['Campanha', 'Métricas demonstrativas'], statuses: ['Ativa', 'Pausada'],
    rows: samples(['Conheça o CRM', 'R$ 240,00 · 32 leads · R$ 7,50 por lead', 'Ativa'], ['Demonstração pelo WhatsApp', 'R$ 180,00 · 21 leads · R$ 8,57 por lead', 'Pausada']),
  },
  '/app/ads/google': {
    columns: ['Campanha', 'Métricas demonstrativas'], statuses: ['Ativa', 'Pausada'],
    rows: samples(['CRM para WhatsApp', 'R$ 350,00 · 22 conversões', 'Ativa'], ['CRM para equipes pequenas', 'R$ 120,00 · 8 conversões', 'Pausada']),
  },
  '/app/team': {
    columns: ['Pessoa', 'Função'], statuses: ['Ativa', 'Convidada', 'Inativa'], create: 'Adicionar pessoa',
    rows: samples(['Camila Costa', 'Administradora', 'Ativa'], ['Rafael Nunes', 'Gestor de vendas', 'Ativa'], ['Bia Martins', 'Atendente', 'Ativa']),
  },
  '/app/settings/organizacoes': {
    columns: ['Organização', 'Segmento ou operação'], statuses: ['Ativa', 'Em implantação', 'Pausada'], create: 'Nova organização',
    rows: samples(['Estúdio Horizonte', 'Operação comercial principal', 'Ativa'], ['Casa Aurora', 'Varejo e decoração', 'Em implantação'], ['Ponto Norte', 'Serviços e treinamento', 'Ativa']),
  },
  '/app/settings/links-de-contato': {
    columns: ['Tipo de link', 'Finalidade'], statuses: ['Ativo', 'Arquivado'], create: 'Novo tipo de link',
    rows: samples(['Portfólio', 'Apresentação de projetos do contato', 'Ativo'], ['Site da empresa', 'Página institucional', 'Ativo'], ['Proposta', 'Documento comercial vinculado', 'Ativo']),
  },
  '/app/settings/conversoes': {
    columns: ['Conversão', 'Gatilho do evento'], statuses: ['Ativa', 'Pausada'], create: 'Nova conversão',
    rows: samples(['Lead qualificado', 'Entrada na etapa Qualificação', 'Ativa'], ['Venda concluída', 'Entrada na etapa Ganho', 'Ativa']),
  },
  '/app/settings/api-tokens': {
    columns: ['Nome do token simulado', 'Escopo fictício'], statuses: ['Ativo', 'Revogado'], create: 'Novo token simulado',
    rows: samples(['Integração de contatos', 'Leitura de contatos · demo-contatos-001', 'Ativo'], ['Relatórios', 'Leitura de métricas · demo-metricas-002', 'Revogado']),
    action: { label: 'Revogar na demo', when: ['Ativo'], next: 'Revogado' },
  },
  '/app/settings/templates': {
    columns: ['Template', 'Texto fictício'], statuses: ['Rascunho', 'Em análise', 'Aprovado'], create: 'Novo template da Meta', textarea: true,
    rows: samples(['Lembrete de horário', 'Olá! Seu horário está reservado para amanhã.', 'Aprovado'], ['Retorno comercial', 'Olá! Sua proposta está pronta para revisão.', 'Rascunho']),
    action: { label: 'Simular submissão', when: ['Rascunho'], next: 'Em análise' },
  },
  '/app/settings/atualizacao': {
    columns: ['Canal', 'Versão de exemplo'], statuses: ['Disponível', 'Simulado'],
    rows: samples(['Estável', 'Versão demonstrativa mais recente', 'Disponível']),
    action: { label: 'Simular atualização', when: ['Disponível'], next: 'Simulado' },
  },
  '/app/settings/billing': {
    columns: ['Referência', 'Plano e valor fictício'], statuses: ['Pago', 'Pendente'],
    rows: samples(['Mês anterior', 'Plano Equipe · R$ 490,00', 'Pago'], ['Mês atual', 'Plano Equipe · R$ 490,00', 'Pendente']),
    action: { label: 'Simular pagamento', when: ['Pendente'], next: 'Pago' },
  },
  '/app/settings/meta-ads': {
    columns: ['Conta demonstrativa', 'Origem dos indicadores'], statuses: ['Desconectado', 'Conectado'],
    rows: samples(['Estúdio Horizonte Ads', 'Relatórios fictícios de leads do Instagram', 'Conectado']),
    action: { label: 'Simular conexão', when: ['Desconectado'], next: 'Conectado' },
    reverse: { label: 'Desconectar', when: ['Conectado'], next: 'Desconectado' },
  },
  '/app/settings/canal-oficial': {
    columns: ['Canal', 'Conta de exemplo'], statuses: ['Desconectado', 'Conectado'],
    rows: samples(['WhatsApp comercial', 'Número fictício (00) 90000-0201', 'Conectado']),
    action: { label: 'Simular conexão', when: ['Desconectado'], next: 'Conectado' },
    reverse: { label: 'Desconectar', when: ['Conectado'], next: 'Desconectado' },
  },
  '/app/extensions': {
    columns: ['Extensão', 'Finalidade'], statuses: ['Ativa', 'Pausada'], create: 'Nova extensão simulada',
    rows: samples(['Agenda ampliada', 'Exibe próximos horários vinculados ao contato', 'Ativa'], ['Painel de parceiros', 'Atalhos para oportunidades de indicação', 'Pausada']),
    action: { label: 'Ativar', when: ['Pausada'], next: 'Ativa' },
    reverse: { label: 'Pausar', when: ['Ativa'], next: 'Pausada' },
  },
  '/app/integracao-dados': {
    columns: ['Fonte', 'Dados simulados'], statuses: ['Desconectado', 'Conectado'], create: 'Nova fonte simulada',
    rows: samples(['Catálogo comercial', 'Produtos e preços de exemplo', 'Conectado'], ['Clientes legados', 'Cadastro de clientes fictícios', 'Desconectado']),
    action: { label: 'Simular conexão', when: ['Desconectado'], next: 'Conectado' },
    reverse: { label: 'Desconectar', when: ['Conectado'], next: 'Desconectado' },
  },
  '/app/settings/tags': {
    columns: ['Etiqueta', 'Finalidade'], statuses: ['Ativa', 'Arquivada'], create: 'Nova etiqueta',
    rows: samples(['Lead quente', 'Contato com intenção clara de compra', 'Ativa'], ['Orçamento', 'Aguardando envio de orçamento', 'Ativa'], ['Follow-up', 'Retomar atendimento', 'Ativa']),
  },
  '/app/settings/tenant/agenda': {
    columns: ['Tipo', 'Duração e finalidade'], statuses: ['Ativo', 'Pausado'], create: 'Novo tipo',
    rows: samples(['Demonstração', '30 min · Apresentação do produto', 'Ativo'], ['Treinamento', '60 min · Equipe comercial', 'Ativo']),
  },
  '/app/settings/automacoes': {
    columns: ['Automação', 'Gatilho e ação'], statuses: ['Ativa', 'Pausada'], create: 'Nova automação',
    rows: samples(['Criar tarefa após enviar proposta', 'Etapa Proposta → criar tarefa para dois dias depois', 'Ativa'], ['Boas-vindas a novo cliente', 'Etapa Ganho → preparar mensagem de boas-vindas', 'Pausada']),
    action: { label: 'Ativar', when: ['Pausada'], next: 'Ativa' },
    reverse: { label: 'Pausar', when: ['Ativa'], next: 'Pausada' },
  },
  '/app/settings/followup-por-etapa': {
    columns: ['Etapa', 'Regra de retorno'], statuses: ['Ativo', 'Pausado'], create: 'Nova regra',
    rows: samples(['Proposta', 'Retornar após dois dias sem resposta', 'Ativo'], ['Negociação', 'Retornar após um dia sem resposta', 'Pausado']),
  },
  '/app/settings/tenant/proposals/modelos': {
    columns: ['Modelo', 'Estrutura'], statuses: ['Ativo', 'Rascunho'], create: 'Novo modelo', textarea: true,
    rows: samples(['Proposta comercial', 'Contexto, escopo, investimento e próximos passos.', 'Ativo']),
  },
  '/app/cadencias': {
    columns: ['Cadência', 'Etapas'], statuses: ['Ativa', 'Pausada', 'Rascunho'], create: 'Nova cadência',
    rows: samples(['Contato comercial', 'Dia 1 · apresentação. Dia 3 · retorno. Dia 7 · encerramento.', 'Ativa']),
  },
  '/app/lgpd/requests': {
    columns: ['Solicitação', 'Contato fictício'], statuses: ['Aguardando', 'Em análise', 'Resolvido'], create: 'Nova solicitação simulada',
    rows: samples(['Cópia dos dados', 'André Teixeira', 'Aguardando']),
    action: { label: 'Concluir revisão', when: ['Aguardando', 'Em análise'], next: 'Resolvido' },
  },
};

type Preference = {
  label: string;
  value: string;
  options?: string[];
  checkbox?: boolean;
};

export const preferences: Record<string, Preference[]> = {
  '/app/settings/profile': [
    { label: 'Nome de exibição', value: 'Camila Costa' },
    { label: 'Idioma', value: 'Português (Brasil)', options: ['Português (Brasil)', 'English', 'Español'] },
    { label: 'Fuso horário', value: 'America/Sao_Paulo', options: ['America/Sao_Paulo', 'America/Manaus', 'America/Fortaleza', 'UTC'] },
  ],
  '/app/settings/tenant': [
    { label: 'Nome da organização', value: 'Estúdio Horizonte' },
    { label: 'Segmento', value: 'Serviços' },
    { label: 'Fuso horário', value: 'America/Sao_Paulo', options: ['America/Sao_Paulo', 'America/Manaus', 'UTC'] },
  ],
  '/app/settings/notifications': [
    { label: 'Avisar sobre novas conversas', value: 'on', checkbox: true },
    { label: 'Avisar sobre prazos de tarefas', value: 'on', checkbox: true },
    { label: 'Avisar sobre novos casos da IA', value: '', checkbox: true },
  ],
  '/app/settings/atendimento': [
    { label: 'Distribuição de conversas', value: 'Fila compartilhada', options: ['Fila compartilhada', 'Rodízio', 'Por canal'] },
    { label: 'Mensagem de boas-vindas', value: 'Olá! Como podemos ajudar?' },
    { label: 'Encaminhar para a equipe fora do horário', value: '', checkbox: true },
  ],
  '/app/settings/metas': [
    { label: 'Meta de vendas (R$)', value: '25000' },
    { label: 'Novos negócios por mês', value: '12' },
    { label: 'Período de revisão', value: 'Mensal', options: ['Semanal', 'Mensal', 'Trimestral'] },
  ],
  '/app/settings/marca': [
    { label: 'Nome na barra superior', value: 'Estúdio Horizonte' },
    { label: 'Nome de quem atende', value: 'Equipe Horizonte' },
  ],
  '/app/settings/recursos': [
    { label: 'Identificar agendamentos', value: 'on', checkbox: true },
    { label: 'Mostrar métrica de tarefas no menu', value: 'on', checkbox: true },
    { label: 'Mostrar métrica da fila no menu', value: 'on', checkbox: true },
  ],
  '/app/settings/security': [
    { label: 'Solicitar verificação em duas etapas (simulação)', value: '', checkbox: true },
    { label: 'Avisar sobre novos acessos (simulação)', value: 'on', checkbox: true },
  ],
  '/app/settings/cadencias': [
    { label: 'Dias entre tentativas', value: '3' },
    { label: 'Limite de tentativas', value: '4' },
    { label: 'Pausar ao receber resposta', value: 'on', checkbox: true },
  ],
  '/app/settings/tenant/proposals': [
    { label: 'Validade padrão', value: '15 dias', options: ['7 dias', '15 dias', '30 dias'] },
    { label: 'Observação padrão', value: 'Valores e prazos sujeitos à aprovação da proposta.' },
  ],
  '/app/settings/aplicativo': [
    { label: 'Abrir no Inbox', value: 'on', checkbox: true },
    { label: 'Mostrar atalho para a agenda', value: 'on', checkbox: true },
  ],
  '/app/settings/tenant/financeiro': [
    { label: 'Moeda', value: 'Real (BRL)', options: ['Real (BRL)', 'Dólar (USD)', 'Euro (EUR)'] },
    { label: 'Forma de pagamento padrão', value: 'Pix', options: ['Pix', 'Cartão', 'Boleto'] },
    { label: 'Vencimento padrão (dias)', value: '10' },
  ],
  '/app/settings/tenant/whatsapp': [
    { label: 'Nome de exibição', value: 'Comercial Horizonte' },
    { label: 'Mensagem fora do expediente', value: 'Recebemos sua mensagem. Nossa equipe retorna no próximo horário útil.' },
    { label: 'Encaminhar conversas novas para a fila', value: 'on', checkbox: true },
  ],
  '/app/settings/voip-trunk': [
    { label: 'Nome da conexão fictícia', value: 'Telefonia Horizonte' },
    { label: 'Servidor de exemplo', value: 'telefonia.example.com' },
    { label: 'Mostrar atalho de telefonia', value: '', checkbox: true },
  ],
  '/app/settings/servidor-mcp-externo': [
    { label: 'Nome do servidor fictício', value: 'Catálogo de demonstração' },
    { label: 'Endereço de exemplo', value: 'https://catalogo.example.com/mcp' },
    { label: 'Integração simulada ativa', value: '', checkbox: true },
  ],
};
