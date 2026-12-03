export const channels = ['WhatsApp', 'Instagram', 'Webchat'] as const;
export const queues = ['Fila', 'Minhas', 'Com a IA', 'Encerradas'] as const;
export const team = ['Camila Costa', 'Rafael Nunes', 'Bia Martins'];

export type Channel = (typeof channels)[number];
export type Queue = (typeof queues)[number];
export type Contact = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  tags: string[];
  notes: string;
};

export type Message = {
  id: string;
  kind: 'in' | 'out' | 'note';
  body: string;
  day: string;
  time: string;
};

export type Conversation = {
  id: string;
  contactId: string;
  channel: Channel;
  queue: Queue;
  owner: string;
  unread: number;
  startedOn: string;
  closedOn?: string;
  messages: Message[];
};

export type Pipeline = {
  id: string;
  name: string;
  description: string;
  stages: string[];
};

export type Deal = {
  id: string;
  pipelineId: string;
  stage: string;
  name: string;
  contactId: string;
  value: number;
  owner: string;
  wonOn?: string;
};

export type Task = {
  id: string;
  name: string;
  contactId: string;
  day: string;
  owner: string;
  status: 'Pendente' | 'Em andamento' | 'Concluída';
};

export type Appointment = {
  id: string;
  name: string;
  contactId: string;
  day: string;
  time: string;
  status: 'Confirmado' | 'Pendente' | 'Concluído' | 'Cancelado';
};

export type Agent = {
  id: string;
  name: string;
  description: string;
  instructions: string;
  channel: Channel;
  active: boolean;
};

export type Row = { id: string; name: string; detail: string; status: string };

export type DemoData = {
  contacts: Contact[];
  conversations: Conversation[];
  pipelines: Pipeline[];
  deals: Deal[];
  tasks: Task[];
  appointments: Appointment[];
  agents: Agent[];
  rows: Record<string, Row[]>;
  settings: Record<string, Record<string, string>>;
  theme: 'light' | 'dark';
};

export function dayAt(offset = 0, today = new Date()) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function formatDay(day: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('pt-BR', options).format(new Date(`${day}T12:00:00`));
}

export function clock() {
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format();
}

export const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const newId = () => crypto.randomUUID();

export function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export function matches(filter: string, ...texts: string[]) {
  return normalize(texts.join(' ')).includes(normalize(filter));
}

export function lastMessage(conversation: Conversation) {
  return conversation.messages.filter((message) => message.kind !== 'note').at(-1);
}

function contact(id: string, name: string, company: string, number: string, tags: string[]): Contact {
  const emailName = normalize(name).replaceAll(' ', '.');
  return { id, name, company, email: `${emailName}@example.com`, phone: `(00) 90000-${number}`, tags, notes: '' };
}

function message(id: string, kind: Message['kind'], body: string, time: string, day = dayAt()): Message {
  return { id, kind, body, time, day };
}

export function initialData(): DemoData {
  const data: DemoData = {
    contacts: [
      { ...contact('mariana', 'Mariana Lopes', 'Casa Aurora', '0101', ['Lead quente', 'Orçamento']), notes: 'Prefere conversar pela manhã. Quer começar com três atendentes.' },
      contact('pedro', 'Pedro Almeida', 'Vértice Imóveis', '0102', ['Novo lead']),
      contact('isabela', 'Isabela Moraes', 'Bossa Arquitetura', '0103', ['Proposta']),
      contact('joao', 'João Ribeiro', 'Studio Norte', '0104', ['Follow-up']),
      contact('larissa', 'Larissa Campos', 'Flor de Barro', '0105', ['Novo lead']),
      contact('andre', 'André Teixeira', 'Ponto Norte', '0106', ['Cliente']),
      contact('bianca', 'Bianca Ferraz', 'Vila Verde', '0107', ['Lead quente']),
      contact('gabriel', 'Gabriel Soares', 'Oficina Ipê', '0108', ['Cliente']),
      contact('amanda', 'Amanda Lima', 'Casa Brisa', '0109', ['Proposta']),
      contact('luiza', 'Luiza Duarte', 'Ateliê Cedro', '0110', ['Novo lead']),
    ],
    conversations: [
      {
        id: 'mariana', contactId: 'mariana', channel: 'WhatsApp', queue: 'Fila', owner: '', unread: 2, startedOn: dayAt(-1),
        messages: [
          message('m1', 'in', 'Oi! Encontrei vocês no Instagram. Queria saber como funciona o atendimento pelo WhatsApp.', '16:28', dayAt(-1)),
          message('m2', 'out', 'Oi, Mariana! Aqui é a assistente do Estúdio Horizonte. Quantas pessoas atendem junto com você?', '16:29', dayAt(-1)),
          message('m3', 'in', 'Somos três na equipe. Hoje a gente divide um único número e às vezes responde a mesma pessoa duas vezes.', '10:31'),
          message('m4', 'out', 'Entendi. Vou chamar uma pessoa da equipe para mostrar como organizar a fila e o histórico.', '10:32'),
          message('m5', 'in', 'Perfeito! Você consegue me mandar um orçamento ainda hoje?', '10:34'),
        ],
      },
      {
        id: 'pedro', contactId: 'pedro', channel: 'WhatsApp', queue: 'Fila', owner: '', unread: 1, startedOn: dayAt(),
        messages: [message('p1', 'in', 'Bom dia! É possível distribuir os leads entre os corretores?', '10:18')],
      },
      {
        id: 'isabela', contactId: 'isabela', channel: 'Instagram', queue: 'Minhas', owner: 'Camila Costa', unread: 0, startedOn: dayAt(-3),
        messages: [message('i1', 'out', 'Enviei os detalhes da proposta para você, Isabela.', '09:45', dayAt(-3)), message('i2', 'in', 'Recebi a proposta. Podemos conversar na quinta?', '09:52')],
      },
      {
        id: 'joao', contactId: 'joao', channel: 'WhatsApp', queue: 'Minhas', owner: 'Camila Costa', unread: 0, startedOn: dayAt(),
        messages: [message('j1', 'in', 'Pode me mandar um exemplo de funil de vendas?', '09:30'), message('j2', 'out', 'Claro! Vou preparar um exemplo com as etapas do seu atendimento.', '09:35')],
      },
      {
        id: 'larissa', contactId: 'larissa', channel: 'Webchat', queue: 'Com a IA', owner: 'Assistente comercial', unread: 0, startedOn: dayAt(),
        messages: [message('l1', 'in', 'Quero entender como são os agendamentos.', '08:56'), message('l2', 'out', 'A equipe pode organizar os horários em uma agenda compartilhada. Quer marcar uma demonstração?', '08:57')],
      },
      {
        id: 'andre', contactId: 'andre', channel: 'WhatsApp', queue: 'Encerradas', owner: 'Rafael Nunes', unread: 0, startedOn: dayAt(), closedOn: dayAt(),
        messages: [message('a1', 'in', 'Funcionou por aqui. Obrigado pelo atendimento!', '08:40')],
      },
      {
        id: 'bianca', contactId: 'bianca', channel: 'Instagram', queue: 'Fila', owner: '', unread: 1, startedOn: dayAt(),
        messages: [message('b1', 'in', 'Oi! Vocês têm uma demonstração para equipes de vendas?', '08:24')],
      },
      {
        id: 'gabriel', contactId: 'gabriel', channel: 'WhatsApp', queue: 'Minhas', owner: 'Bia Martins', unread: 0, startedOn: dayAt(),
        messages: [message('g1', 'in', 'Podemos marcar o treinamento para o time?', '08:08')],
      },
    ],
    pipelines: [
      {
        id: 'vendas', name: 'Vendas', description: 'Do primeiro contato à venda concluída.',
        stages: ['Entrada', 'Qualificação', 'Proposta', 'Negociação', 'Ganho'],
      },
      {
        id: 'pos-venda', name: 'Pós-venda', description: 'Implantação, treinamento e acompanhamento.',
        stages: ['Entrada', 'Implantação', 'Treinamento', 'Concluído'],
      },
      {
        id: 'parcerias', name: 'Parcerias', description: 'Indicações comerciais e projetos com parceiros.',
        stages: ['Indicação', 'Alinhamento', 'Proposta', 'Ganho'],
      },
    ],
    deals: [
      { id: 'd1', pipelineId: 'vendas', stage: 'Entrada', name: 'Atendimento Casa Aurora', contactId: 'mariana', value: 4200, owner: team[0] },
      { id: 'd2', pipelineId: 'vendas', stage: 'Entrada', name: 'Equipe comercial Vértice', contactId: 'pedro', value: 6800, owner: team[1] },
      { id: 'd3', pipelineId: 'vendas', stage: 'Qualificação', name: 'Agenda Flor de Barro', contactId: 'larissa', value: 2900, owner: team[0] },
      { id: 'd4', pipelineId: 'vendas', stage: 'Qualificação', name: 'CRM Vila Verde', contactId: 'bianca', value: 5400, owner: team[2] },
      { id: 'd5', pipelineId: 'vendas', stage: 'Proposta', name: 'Implantação Bossa', contactId: 'isabela', value: 7200, owner: team[0] },
      { id: 'd6', pipelineId: 'vendas', stage: 'Proposta', name: 'Operação Casa Brisa', contactId: 'amanda', value: 3500, owner: team[1] },
      { id: 'd7', pipelineId: 'vendas', stage: 'Negociação', name: 'Funil Studio Norte', contactId: 'joao', value: 4800, owner: team[2] },
      { id: 'd8', pipelineId: 'vendas', stage: 'Ganho', name: 'Treinamento Ponto Norte', contactId: 'andre', value: 2600, owner: team[1], wonOn: dayAt(-2) },
      { id: 'd9', pipelineId: 'pos-venda', stage: 'Treinamento', name: 'Equipe Oficina Ipê', contactId: 'gabriel', value: 1500, owner: team[2] },
    ],
    tasks: [
      { id: 't1', name: 'Enviar orçamento para Mariana', contactId: 'mariana', day: dayAt(), owner: team[0], status: 'Pendente' },
      { id: 't2', name: 'Revisar proposta da Bossa', contactId: 'isabela', day: dayAt(), owner: team[0], status: 'Em andamento' },
      { id: 't3', name: 'Retornar o contato da Vértice', contactId: 'pedro', day: dayAt(-1), owner: team[1], status: 'Pendente' },
      { id: 't4', name: 'Confirmar treinamento da Oficina Ipê', contactId: 'gabriel', day: dayAt(2), owner: team[2], status: 'Pendente' },
      { id: 't5', name: 'Validar atendimento da Ponto Norte', contactId: 'andre', day: dayAt(-2), owner: team[1], status: 'Concluída' },
    ],
    appointments: [
      { id: 'e1', name: 'Demonstração para Casa Aurora', contactId: 'mariana', day: dayAt(), time: '10:30', status: 'Confirmado' },
      { id: 'e2', name: 'Alinhamento de proposta', contactId: 'isabela', day: dayAt(), time: '15:00', status: 'Pendente' },
      { id: 'e3', name: 'Treinamento da equipe', contactId: 'gabriel', day: dayAt(2), time: '14:00', status: 'Confirmado' },
      { id: 'e4', name: 'Revisão de atendimento', contactId: 'andre', day: dayAt(-1), time: '11:00', status: 'Concluído' },
    ],
    agents: [
      { id: 'comercial', name: 'Assistente comercial', description: 'Recebe, qualifica e encaminha novos contatos.', instructions: 'Cumprimente, identifique a necessidade e ofereça uma demonstração.', channel: 'WhatsApp', active: true },
      { id: 'agenda', name: 'Assistente de agenda', description: 'Ajuda a equipe a encontrar e confirmar horários.', instructions: 'Confirme a data e o horário que a pessoa prefere.', channel: 'Webchat', active: true },
      { id: 'pos-venda', name: 'Assistente de pós-venda', description: 'Acompanha a implantação e encaminha dúvidas.', instructions: 'Pergunte em que etapa da implantação a pessoa está.', channel: 'Instagram', active: false },
      { id: 'qualificacao', name: 'Qualificação de leads', description: 'Organiza necessidades, prazo e tamanho da equipe.', instructions: 'Descubra o objetivo e o prazo da pessoa e passe um resumo à equipe.', channel: 'WhatsApp', active: true },
      { id: 'recepcao', name: 'Recepção do site', description: 'Responde perguntas sobre a primeira demonstração.', instructions: 'Apresente os recursos e ofereça escolher um horário.', channel: 'Webchat', active: true },
      { id: 'propostas', name: 'Acompanhamento de propostas', description: 'Prepara o retorno de negócios em negociação.', instructions: 'Confirme se a proposta chegou e registre as dúvidas.', channel: 'WhatsApp', active: false },
    ],
    rows: {},
    settings: {},
    theme: 'light',
  };
  return populateHistory(data);
}

const firstNames = ['Ana', 'Bruno', 'Carolina', 'Daniel', 'Elisa', 'Felipe', 'Giovana', 'Henrique', 'Inês', 'Júlio', 'Karina', 'Leonardo', 'Marta', 'Nicolas', 'Olívia', 'Paulo', 'Renata', 'Tiago'];
const lastNames = ['Azevedo', 'Meireles', 'Duarte', 'Sampaio', 'Rezende', 'Monteiro', 'Cardoso'];
const businesses = ['Álamo Design', 'Rosa Ateliê', 'Lume Imóveis', 'Prisma Clínica', 'Traço Urbana', 'Pinha Oficina', 'Jardim Vendas', 'Mirante Arquitetura', 'Papelaria Ypê', 'Casa Pátina', 'Varejo Cedral', 'Vale Agência', 'Estação Cerâmica', 'Horizonte Treinamentos', 'Rota Serviços'];
const contactTags = ['Novo lead', 'Orçamento', 'Proposta', 'Follow-up', 'Cliente', 'Indicação'];
const meetingTypes = ['Demonstração', 'Diagnóstico comercial', 'Revisão de proposta', 'Treinamento', 'Acompanhamento'];
const requests = [
  ['Queria centralizar as conversas que chegam em dois números. Como seria?', 'Podemos organizar a fila por canal e manter o histórico em um só lugar.'],
  ['Vocês conseguem me mostrar o funil ainda esta semana?', 'Posso apresentar o quadro com etapas e exemplos de negócios.'],
  ['Quanto fica para uma equipe de cinco pessoas?', 'Vou conferir o escopo e preparar uma proposta com os valores e o prazo.'],
  ['Preciso organizar os agendamentos sem planilha. O que vocês oferecem?', 'A agenda permite separar os horários por dia e acompanhar as confirmações.'],
  ['Já recebi a proposta. Dá para ajustar o prazo de implantação?', 'Vamos revisar o cronograma e acertar as datas com a sua equipe.'],
  ['Quero separar o atendimento de suporte e vendas. É possível?', 'Podemos organizar o fluxo com responsáveis e registros separados.'],
  ['Gostaria de revisar o histórico com uma pessoa da equipe.', 'Vou deixar o resumo do atendimento e encaminhar a conversa.'],
  ['Como eu cadastro os contatos que chegaram pelo Instagram?', 'Você pode criar o contato pelo CRM e usar uma etiqueta para identificar a origem.'],
] as const;

function populateHistory(data: DemoData): DemoData {
  const anchor = new Date();
  const date = (offset: number) => dayAt(offset, anchor);
  const generatedContacts = Array.from({ length: 126 }, (_, index) => {
    const firstName = firstNames[index % firstNames.length];
    const surname = lastNames[Math.floor(index / firstNames.length)];
    const tag = contactTags[index % contactTags.length];
    const tags = index % 4 === 0 ? [tag, 'Prioridade'] : [tag];
    const entry = contact(`contato-${index + 1}`, `${firstName} ${surname}`,
      businesses[index % businesses.length], String(301 + index).padStart(4, '0'), tags);
    if (index % 7 === 0) entry.notes = 'Prefere receber o resumo pelo chat. Revisar o prazo antes de confirmar.';
    return entry;
  });

  const generatedConversations = generatedContacts.slice(0, 118).map((entry, index): Conversation => {
    const age = index < 12 ? index % 4 : 1 + (index * 17) % 29;
    const start = date(-age);
    const last = age > 1 && index % 3 === 0 ? date(1 - age) : start;
    const queue: Queue = age > 5 ? 'Encerradas' : queues[index % queues.length];
    const channel = channels[index % 5 < 3 ? 0 : index % 5 === 3 ? 1 : 2];
    const [question, answer] = requests[index % requests.length];
    const hour = String(9 + index % 8).padStart(2, '0');
    const messages = [
      message(`h-${index}-a`, 'in', question, `${hour}:14`, start),
      message(`h-${index}-b`, 'out', answer, `${hour}:18`, start),
      message(`h-${index}-c`, 'in', index % 2 === 0 ? 'Certo. Vamos alinhar os detalhes por aqui.' : 'Ótimo, vou repassar para a equipe.', `${hour}:27`, last),
    ];
    if (queue === 'Encerradas') messages.push(message(`h-${index}-d`, 'out', 'Combinado. Atendimento finalizado por aqui. Obrigado pelo retorno!', `${hour}:38`, last));
    const owner = queue === 'Fila' ? '' : queue === 'Com a IA' ? data.agents[index % data.agents.length].name : team[index % team.length];
    return { id: `hist-${index + 1}`, contactId: entry.id, startedOn: start, closedOn: queue === 'Encerradas' ? last : undefined, channel, queue, owner, unread: queue === 'Fila' ? index % 3 + 1 : 0, messages };
  }).sort((a, b) => (lastMessage(b)?.day ?? b.startedOn).localeCompare(lastMessage(a)?.day ?? a.startedOn));

  const generatedDeals = generatedContacts.slice(10, 82).map((entry, index): Deal => {
    const pipeline = data.pipelines[index % 5 < 3 ? 0 : index % 5 === 3 ? 1 : 2];
    const stage = pipeline.stages[Math.floor(index / 3) % pipeline.stages.length];
    return {
      id: `negocio-${index + 1}`, pipelineId: pipeline.id, contactId: entry.id, stage,
      name: `${meetingTypes[index % meetingTypes.length]} · ${entry.company}`,
      value: 750 + (index * 389 % 8200), owner: team[index % team.length],
      wonOn: stage === 'Ganho' ? date(-((index * 11) % 29)) : undefined,
    };
  });

  const generatedTasks = generatedContacts.slice(22, 74).map((entry, index): Task => {
    const offset = (index * 11) % 36 - 26;
    return {
      id: `tarefa-${index + 1}`, contactId: entry.id, day: date(offset), owner: team[index % team.length],
      name: `${['Enviar resumo para', 'Retornar a proposta de', 'Confirmar horário com', 'Revisar o funil de', 'Atualizar o contato de'][index % 5]} ${entry.name}`,
      status: offset < -4 ? 'Concluída' : taskStatusesForHistory[index % taskStatusesForHistory.length],
    };
  });

  const generatedAppointments = generatedContacts.slice(60, 117).map((entry, index): Appointment => {
    const offset = (index * 13) % 41 - 29;
    return {
      id: `agenda-${index + 1}`, contactId: entry.id, day: date(offset),
      name: `${meetingTypes[index % meetingTypes.length]} · ${entry.company}`,
      time: `${String(9 + index % 8).padStart(2, '0')}:${index % 2 ? '30' : '00'}`,
      status: offset < 0 ? (index % 13 === 0 ? 'Cancelado' : 'Concluído') : (index % 3 ? 'Confirmado' : 'Pendente'),
    };
  });

  const generatedActivities = generatedConversations.filter((_, index) => index % 2 === 0).map((entry, index): Row => {
    const person = generatedContacts.find((item) => item.id === entry.contactId);
    return {
      id: `atividade-${index + 1}`, name: `Conversa com ${person?.name ?? 'Contato'}`,
      detail: `${entry.channel} · ${formatDay(entry.startedOn)} · ${entry.owner || 'Fila de atendimento'}`, status: entry.queue,
    };
  });

  const agentRuns = generatedConversations.filter((_, index) => index % 3 === 0).map((entry, index): Row => ({
    id: `execucao-${index + 1}`, name: `${data.agents[index % data.agents.length].name} · ${entry.channel}`,
    detail: `${formatDay(entry.startedOn)} · ${requests[index % requests.length][0]}`, status: index % 9 ? 'Executada' : 'Em revisão',
  }));

  return {
    ...data,
    contacts: [...data.contacts, ...generatedContacts],
    conversations: [...data.conversations, ...generatedConversations],
    deals: [...data.deals, ...generatedDeals],
    tasks: [...data.tasks, ...generatedTasks],
    appointments: [...data.appointments, ...generatedAppointments],
    rows: { '/app/activities': generatedActivities, '/app/ai/runs': agentRuns },
  };
}

const taskStatusesForHistory = ['Pendente', 'Em andamento', 'Concluída'] as const;
