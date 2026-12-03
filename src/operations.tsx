import { ArrowLeft } from '@phosphor-icons/react/dist/icons/ArrowLeft';
import { ArrowRight } from '@phosphor-icons/react/dist/icons/ArrowRight';
import { Check } from '@phosphor-icons/react/dist/icons/Check';
import { DownloadSimple } from '@phosphor-icons/react/dist/icons/DownloadSimple';
import { PencilSimple } from '@phosphor-icons/react/dist/icons/PencilSimple';
import { Plus } from '@phosphor-icons/react/dist/icons/Plus';
import { Robot } from '@phosphor-icons/react/dist/icons/Robot';
import { Sparkle } from '@phosphor-icons/react/dist/icons/Sparkle';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { brl, channels, dayAt, formatDay, matches, newId } from './data';
import type { Agent, Appointment, Channel, Task } from './data';
import { downloadCsv } from './csv';
import { useDemo } from './store';
import { Badge } from './upstream/ui/badge';
import { Button } from './upstream/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './upstream/ui/card';
import { Input } from './upstream/ui/input';
import { Textarea } from './upstream/ui/textarea';
import {
  ChannelIcon, ChannelSelect, ContactSelect, EditForm, Empty, Field, Metric, Modal, OwnerSelect, PageHeader,
  SearchInput, Select, Status, value,
} from './ui';

const taskStatuses = ['Pendente', 'Em andamento', 'Concluída'] as const;
const appointmentStatuses = ['Confirmado', 'Pendente', 'Concluído', 'Cancelado'] as const;

export function TasksPage() {
  const { data, setData, notify } = useDemo();
  const [filter, setFilter] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<Task | 'new' | null>(null);
  const selected = editing && editing !== 'new' ? editing : undefined;
  const today = dayAt();
  const shown = data.tasks.filter((task) => {
    const allowed = !status || task.status === status || (status === 'Vencida' && task.day < today && task.status !== 'Concluída');
    return allowed && matches(filter, task.name, task.owner, data.contacts.find((contact) => contact.id === task.contactId)?.name ?? '');
  });

  function save(form: FormData) {
    const name = value(form, 'name');
    if (!name) { notify('Informe o título da tarefa.'); return; }
    const entry: Task = { id: selected?.id ?? newId(), name, contactId: value(form, 'contactId'), day: value(form, 'day'), owner: value(form, 'owner'), status: value(form, 'status') as Task['status'] };
    setData((previous) => ({ ...previous, tasks: selected ? previous.tasks.map((task) => task.id === selected.id ? entry : task) : [entry, ...previous.tasks] }));
    setEditing(null);
    notify(selected ? 'Tarefa atualizada.' : 'Tarefa criada.');
  }

  function toggle(task: Task) {
    const nextStatus = task.status === 'Concluída' ? 'Pendente' : 'Concluída';
    setData((previous) => ({ ...previous, tasks: previous.tasks.map((item) => item.id === task.id ? { ...item, status: nextStatus } : item) }));
    notify(nextStatus === 'Concluída' ? 'Tarefa concluída.' : 'Tarefa reaberta.');
  }

  return <div className="page">
    <PageHeader title="Tarefas" icon="ListChecks" description="Acompanhe prazos e combinados da equipe."
      actions={<Button onClick={() => setEditing('new')}><Plus /> Nova tarefa</Button>} />
    <div className="metrics-grid metrics-three">
      <Metric icon="ListChecks" label="Abertas" value={data.tasks.filter((task) => task.status !== 'Concluída').length} />
      <Metric icon="ClockCountdown" label="Vencidas" value={data.tasks.filter((task) => task.day < today && task.status !== 'Concluída').length} />
      <Metric icon="CheckCircle" label="Concluídas" value={data.tasks.filter((task) => task.status === 'Concluída').length} />
    </div>
    <section className="panel">
      <div className="panel-toolbar"><SearchInput label="Buscar tarefas" value={filter} onChange={setFilter} />
        <Select aria-label="Filtrar por situação" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Todas as situações</option>{[...taskStatuses, 'Vencida'].map((item) => <option key={item}>{item}</option>)}</Select>
      </div>
      {shown.length ? <div className="table-scroll"><table className="data-table">
        <thead><tr><th>Tarefa</th><th>Responsável</th><th>Prazo</th><th>Situação</th><th><span className="sr-only">Editar</span></th></tr></thead>
        <tbody>{shown.map((task) => <tr key={task.id}>
          <td><label className="task-check"><input type="checkbox" checked={task.status === 'Concluída'} onChange={() => toggle(task)} /><span>{task.name}</span></label></td>
          <td>{task.owner}</td><td>{formatDay(task.day)}</td><td><Status value={task.day < today && task.status !== 'Concluída' ? 'Vencida' : task.status} /></td>
          <td><Button aria-label={`Editar ${task.name}`} title="Editar tarefa" variant="ghost" size="icon" onClick={() => setEditing(task)}><PencilSimple /></Button></td>
        </tr>)}</tbody>
      </table></div> : <Empty title="Nenhuma tarefa encontrada" description="Altere os filtros ou adicione uma nova tarefa." icon="ListChecks" />}
    </section>
    {editing && <Modal title={selected ? 'Editar tarefa' : 'Nova tarefa'} onClose={() => setEditing(null)}>
      <EditForm onClose={() => setEditing(null)} onSave={save}>
        <Field label="Título"><Input required name="name" defaultValue={selected?.name} /></Field>
        <Field label="Contato"><ContactSelect contacts={data.contacts} selected={selected?.contactId} /></Field>
        <div className="form-split">
          <Field label="Prazo"><Input required type="date" name="day" defaultValue={selected?.day ?? today} /></Field>
          <Field label="Situação"><Select name="status" defaultValue={selected?.status ?? 'Pendente'}>{taskStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        </div>
        <Field label="Responsável"><OwnerSelect selected={selected?.owner} /></Field>
      </EditForm>
    </Modal>}
  </div>;
}

export function AgendaPage() {
  const { data, setData, notify } = useDemo();
  const today = dayAt();
  const [day, setDay] = useState(today);
  const [editing, setEditing] = useState<Appointment | 'new' | null>(null);
  const selected = editing && editing !== 'new' ? editing : undefined;
  const currentDate = new Date(`${day}T12:00:00`);
  const monday = -((currentDate.getDay() + 6) % 7);
  const week = Array.from({ length: 7 }, (_, index) => dayAt(monday + index, currentDate));
  const events = data.appointments.filter((item) => item.day === day).sort((a, b) => a.time.localeCompare(b.time));

  function save(form: FormData) {
    const name = value(form, 'name');
    if (!name) { notify('Informe o título do agendamento.'); return; }
    const entry: Appointment = {
      id: selected?.id ?? newId(), name, contactId: value(form, 'contactId'), day: value(form, 'day'),
      time: value(form, 'time'), status: value(form, 'status') as Appointment['status'],
    };
    setData((previous) => ({ ...previous, appointments: selected ? previous.appointments.map((item) => item.id === selected.id ? entry : item) : [...previous.appointments, entry] }));
    setDay(entry.day);
    setEditing(null);
    notify(selected ? 'Agendamento atualizado.' : 'Agendamento criado.');
  }

  return <div className="page">
    <PageHeader title="Agenda" icon="CalendarBlank" description="Veja os horários que estão marcados e organize novos atendimentos."
      actions={<Button onClick={() => setEditing('new')}><Plus /> Novo agendamento</Button>} />
    <section className="panel calendar">
      <div className="panel-heading agenda-heading">
        <h2>{formatDay(day, { month: 'long', year: 'numeric' })}</h2>
        <div className="toolbar">
          <Button variant="ghost" size="icon" aria-label="Semana anterior" onClick={() => setDay(dayAt(-7, currentDate))}><ArrowLeft /></Button>
          <Button variant="outline" size="sm" onClick={() => setDay(today)}>Hoje</Button>
          <Button variant="ghost" size="icon" aria-label="Próxima semana" onClick={() => setDay(dayAt(7, currentDate))}><ArrowRight /></Button>
        </div>
      </div>
      <div className="calendar-week">{week.map((date) => {
        const count = data.appointments.filter((item) => item.day === date && item.status !== 'Cancelado').length;
        return <button type="button" aria-pressed={date === day} aria-label={formatDay(date, { dateStyle: 'full' })} className={date === day ? 'chosen' : ''} key={date} onClick={() => setDay(date)}>
          <span>{formatDay(date, { weekday: 'short' }).replace('.', '')}</span><strong>{date.slice(-2)}</strong><small>{count ? `${count} agend.` : ' '}</small>
        </button>;
      })}</div>
      <div className="agenda-list"><h3>{day === today ? 'Hoje · ' : ''}{formatDay(day, { day: 'numeric', month: 'long' })}</h3>
        {events.map((entry) => <button type="button" className="agenda-event" key={entry.id} onClick={() => setEditing(entry)}>
          <time>{entry.time}</time><span><strong>{entry.name}</strong><small>{data.contacts.find((contact) => contact.id === entry.contactId)?.name || 'Sem contato vinculado'}</small></span>
          <Status value={entry.status} />
        </button>)}
        {!events.length && <Empty icon="CalendarBlank" title="Nenhum agendamento para este dia" />}
      </div>
    </section>
    {editing && <Modal title={selected ? 'Editar agendamento' : 'Novo agendamento'} onClose={() => setEditing(null)}>
      <EditForm onClose={() => setEditing(null)} onSave={save}>
        <Field label="Título"><Input name="name" required defaultValue={selected?.name} /></Field>
        <Field label="Contato"><ContactSelect contacts={data.contacts} selected={selected?.contactId} /></Field>
        <div className="form-split">
          <Field label="Data"><Input name="day" type="date" required defaultValue={selected?.day ?? day} /></Field>
          <Field label="Horário"><Input name="time" type="time" required defaultValue={selected?.time ?? '09:00'} /></Field>
        </div>
        <Field label="Situação"><Select name="status" defaultValue={selected?.status ?? 'Confirmado'}>{appointmentStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
      </EditForm>
    </Modal>}
  </div>;
}

export function AgentsPage() {
  const { data, setData, notify } = useDemo();
  const [filter, setFilter] = useState('');
  const shown = data.agents.filter((agent) => matches(filter, agent.name, agent.description, agent.channel));

  function toggle(agent: Agent) {
    setData((previous) => ({ ...previous, agents: previous.agents.map((item) => item.id === agent.id ? { ...item, active: !item.active } : item) }));
    notify(agent.active ? 'Agente pausado.' : 'Agente ativado.');
  }

  return <div className="page">
    <PageHeader title="Agentes" icon="Robot" description="Configure agentes para atender, qualificar e encaminhar conversas."
      actions={<Button asChild><Link to="/app/ai/agents/new"><Plus /> Novo agente</Link></Button>} />
    <div className="board-toolbar"><SearchInput label="Buscar agentes" value={filter} onChange={setFilter} /></div>
    <div className="card-grid">{shown.map((agent) => <Card className="demo-card" key={agent.id}>
      <CardHeader>
        <div className="card-emblem"><span className="page-icon"><Robot size={21} /></span><Status value={agent.active ? 'Ativo' : 'Pausado'} /></div>
        <CardTitle>{agent.name}</CardTitle><CardDescription>{agent.description}</CardDescription>
      </CardHeader>
      <CardContent><span className="line-detail"><ChannelIcon channel={agent.channel} /> {agent.channel}</span>
        <div className="toolbar mt-4"><Button variant="outline" asChild><Link to={`/app/ai/agents/${agent.id}`}>Configurar <ArrowRight /></Link></Button>
          <Button variant="ghost" onClick={() => toggle(agent)}>{agent.active ? 'Pausar' : 'Ativar'}</Button></div>
      </CardContent>
    </Card>)}</div>
    {!shown.length && <Empty title="Nenhum agente encontrado" icon="Robot" />}
  </div>;
}

export function AgentPage() {
  const { id } = useParams();
  const { data, setData, notify } = useDemo();
  const navigate = useNavigate();
  const agent = data.agents.find((item) => item.id === id);
  const creating = id === 'new';
  const [sample, setSample] = useState('');
  const [trial, setTrial] = useState<{ query: string; reply: string } | null>(null);
  if (!agent && !creating) return <div className="page"><Empty title="Agente indisponível"><Link className="text-link" to="/app/ai/agents">Voltar para agentes</Link></Empty></div>;

  function save(form: FormData) {
    const name = value(form, 'name');
    if (!name) { notify('Informe o nome do agente.'); return; }
    const entry: Agent = {
      id: agent?.id ?? newId(), name, description: value(form, 'description'), instructions: value(form, 'instructions'),
      channel: value(form, 'channel') as Channel, active: value(form, 'active') === 'on',
    };
    setData((previous) => ({ ...previous, agents: agent ? previous.agents.map((item) => item.id === agent.id ? entry : item) : [...previous.agents, entry] }));
    notify(agent ? 'Agente atualizado.' : 'Agente criado.');
    if (!agent) navigate(`/app/ai/agents/${entry.id}`, { replace: true });
  }

  function testAgent() {
    const query = sample.trim();
    if (!query) return;
    const reply = matches('horário', query) || matches('agendar', query)
      ? 'Posso ajudar a marcar uma demonstração. Qual dia e período funcionam melhor para você?'
      : matches('preço', query) || matches('orçamento', query)
        ? 'Para montar um orçamento, quantas pessoas vão usar o CRM e por qual canal chegam os contatos?'
        : 'Olá! Posso ajudar com atendimento, funil de vendas ou agenda. O que você quer conhecer primeiro?';
    setTrial({ query, reply });
  }

  return <div className="page">
    <PageHeader title={agent?.name ?? 'Novo agente'} icon="Robot" back={{ href: '/app/ai/agents', label: 'Agentes' }} />
    <div className="detail-grid agent-grid">
      <section className="panel detail-panel"><h2>Configuração do agente</h2>
        <form className="edit-form" onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
          <Field label="Nome"><Input name="name" required defaultValue={agent?.name} /></Field>
          <Field label="Descrição"><Input name="description" defaultValue={agent?.description} /></Field>
          <Field label="Canal"><ChannelSelect selected={agent?.channel} /></Field>
          <Field label="Instruções"><Textarea name="instructions" rows={5} defaultValue={agent?.instructions} /></Field>
          <label className="task-check"><input type="checkbox" name="active" defaultChecked={agent?.active ?? true} /> Agente ativo</label>
          <div className="form-actions"><Button type="submit"><Check /> Salvar agente</Button></div>
        </form>
      </section>
      <section className="panel detail-panel"><div className="card-emblem"><h2>Testar agente</h2><Badge variant="neutral">Resposta simulada</Badge></div>
        <p className="muted">Experimente uma mensagem de exemplo para ver como a resposta aparece no atendimento.</p>
        <form className="edit-form" onSubmit={(event) => { event.preventDefault(); testAgent(); }}>
          <Field label="Mensagem de exemplo"><Textarea value={sample} onChange={(event) => setSample(event.target.value)} placeholder="Quanto custa para uma equipe de três pessoas?" rows={3} /></Field>
          <Button type="submit" disabled={!sample.trim()}><Sparkle /> Simular resposta</Button>
        </form>
        {trial && <div className="agent-trial" role="status"><p>{trial.query}</p><div><Robot size={18} /><p>{trial.reply}</p></div></div>}
      </section>
    </div>
  </div>;
}

export function MetricsPage({ sales = false }: { sales?: boolean }) {
  const { data } = useDemo();
  const [days, setDays] = useState(7);
  const [channel, setChannel] = useState('');
  const conversations = data.conversations.filter((item) => !channel || item.channel === channel);
  const today = dayAt();
  const firstDay = dayAt(1 - days);
  const won = data.deals.filter((item) => item.stage === 'Ganho' && item.wonOn && item.wonOn >= firstDay && item.wonOn <= today);
  const revenue = won.reduce((total, item) => total + item.value, 0);
  const daily = Array.from({ length: days }, (_, index) => {
    const day = dayAt(index - days + 1);
    return { day, amount: sales ? won.filter((deal) => deal.wonOn === day).length : conversations.filter((item) => item.startedOn === day).length };
  });
  const max = Math.max(1, ...daily.map((item) => item.amount));
  const total = conversations.filter((item) => item.startedOn >= firstDay && item.startedOn <= today).length;
  const series = sales ? 'Negócios ganhos' : 'Conversas';

  return <div className="page">
    <PageHeader title={sales ? 'Vendas' : 'Desempenho'} icon="ChartBar" description="Acompanhe os indicadores do atendimento e do funil."
      actions={<Button variant="outline" onClick={() => downloadCsv(sales ? 'deskcomm-vendas-demo.csv' : 'deskcomm-desempenho-demo.csv', [['Dia', series], ...daily.map((item) => [item.day, String(item.amount)])])}><DownloadSimple /> Exportar CSV</Button>} />
    <div className="board-toolbar">
      <Select aria-label="Período" value={days} onChange={(event) => setDays(Number(event.target.value))}><option value={1}>Hoje</option><option value={7}>Últimos 7 dias</option><option value={30}>Últimos 30 dias</option></Select>
      {!sales && <Select aria-label="Canal" value={channel} onChange={(event) => setChannel(event.target.value)}><option value="">Todos os canais</option>{channels.map((item) => <option key={item}>{item}</option>)}</Select>}
    </div>
    <div className="metrics-grid">
      {sales ? <>
        <Metric icon="Kanban" label="Negócios em aberto" value={data.deals.filter((item) => !['Ganho', 'Concluído'].includes(item.stage)).length} />
        <Metric icon="ChartBar" label="Valor médio ganho" value={brl.format(won.length ? revenue / won.length : 0)} />
      </> : <>
        <Metric icon="ChatCircle" label="Conversas no período" value={total} />
        <Metric icon="CheckCircle" label="Encerradas hoje" value={conversations.filter((item) => item.closedOn === today).length} />
      </>}
      <Metric icon="Kanban" label="Negócios ganhos" value={won.length} detail="Todos os funis" />
      <Metric icon="ChartLineUp" label="Valor ganho" value={brl.format(revenue)} detail="Todos os funis" />
    </div>
    <section className="panel"><div className="panel-heading"><h2>{series} por dia</h2></div>
      <div className={`bar-chart ${days > 7 ? 'bar-chart-dense' : ''}`} aria-label={`${series} por dia`}>
        {daily.map(({ day, amount }, index) => <div className="chart-column" key={day} title={`${formatDay(day)} · ${amount}`}>
          <div className="chart-track"><div className="chart-bar" style={{ '--bar-height': `${Math.max(2, amount / max * 100)}%` } as React.CSSProperties}>{(days < 8 || index % 5 === 0) && <span>{amount}</span>}</div></div>
          <small>{days < 8 || index % 5 === 0 ? formatDay(day, { day: '2-digit', month: '2-digit' }) : ' '}</small>
        </div>)}
      </div>
    </section>
  </div>;
}
