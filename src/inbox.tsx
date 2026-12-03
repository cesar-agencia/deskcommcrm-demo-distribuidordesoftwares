import { ArrowLeft } from '@phosphor-icons/react/dist/icons/ArrowLeft';
import { ArrowSquareOut } from '@phosphor-icons/react/dist/icons/ArrowSquareOut';
import { Check } from '@phosphor-icons/react/dist/icons/Check';
import { CheckCircle } from '@phosphor-icons/react/dist/icons/CheckCircle';
import { Checks } from '@phosphor-icons/react/dist/icons/Checks';
import { ChatCircle } from '@phosphor-icons/react/dist/icons/ChatCircle';
import { Clock } from '@phosphor-icons/react/dist/icons/Clock';
import { EnvelopeSimple } from '@phosphor-icons/react/dist/icons/EnvelopeSimple';
import { FileText } from '@phosphor-icons/react/dist/icons/FileText';
import { Info } from '@phosphor-icons/react/dist/icons/Info';
import { PaperPlaneTilt } from '@phosphor-icons/react/dist/icons/PaperPlaneTilt';
import { Phone } from '@phosphor-icons/react/dist/icons/Phone';
import { Plus } from '@phosphor-icons/react/dist/icons/Plus';
import { Robot } from '@phosphor-icons/react/dist/icons/Robot';
import { UserPlus } from '@phosphor-icons/react/dist/icons/UserPlus';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { channels, clock, dayAt, formatDay, lastMessage, matches, newId, queues, team } from './data';
import type { Channel, Contact, Conversation, Queue } from './data';
import { modules } from './modules-data';
import { useDemo } from './store';
import { Badge } from './upstream/ui/badge';
import { Button } from './upstream/ui/button';
import { Textarea } from './upstream/ui/textarea';
import {
  Avatar, ChannelIcon, ChannelSelect, ContactSelect, EditForm, Empty, Field, Modal,
  OwnerSelect, PageHeader, SearchInput, Select, Status, value,
} from './ui';

const tabs = ['Todas', ...queues] as const;
const templatesPath = '/app/templates';

function dayLabel(day: string) {
  if (day === dayAt()) return 'Hoje';
  if (day === dayAt(-1)) return 'Ontem';
  return formatDay(day, { day: 'numeric', month: 'long' });
}

export function InboxPage() {
  const { data, setData, notify } = useDemo();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { id } = useParams();
  const selectedId = id ?? params.get('id');
  const [tab, setTab] = useState<(typeof tabs)[number]>('Todas');
  const [channel, setChannel] = useState('');
  const [filter, setFilter] = useState('');
  const [panel, setPanel] = useState<'open' | 'closed' | 'auto'>('auto');
  const [newConversation, setNewConversation] = useState(false);

  const shown = data.conversations.filter((conversation) => {
    const contact = data.contacts.find((item) => item.id === conversation.contactId);
    const inTab = tab === 'Todas' || (tab === conversation.queue && (tab !== 'Minhas' || conversation.owner === team[0]));
    return inTab && (!channel || conversation.channel === channel)
      && matches(filter, contact?.name ?? '', contact?.company ?? '', lastMessage(conversation)?.body ?? '');
  });
  const selected = data.conversations.find((conversation) => conversation.id === selectedId) ?? shown[0];
  const contact = data.contacts.find((item) => item.id === selected?.contactId);
  const queueCount = data.conversations.filter((conversation) => conversation.queue === 'Fila').length;

  function selectConversation(conversation: Conversation) {
    if (conversation.unread) {
      setData((previous) => ({
        ...previous,
        conversations: previous.conversations.map((item) => item.id === conversation.id ? { ...item, unread: 0 } : item),
      }));
    }
  }

  function createConversation(form: FormData) {
    const contactId = value(form, 'contactId');
    const selectedChannel = value(form, 'channel') as Channel;
    const existing = data.conversations.find((item) => item.contactId === contactId && item.channel === selectedChannel);
    const conversationId = existing?.id ?? newId();
    if (!existing) {
      const conversation: Conversation = {
        id: conversationId, contactId, channel: selectedChannel, queue: 'Minhas', owner: team[0],
        unread: 0, startedOn: dayAt(), messages: [],
      };
      setData((previous) => ({ ...previous, conversations: [conversation, ...previous.conversations] }));
      notify('Conversa iniciada na demo.');
    }
    setTab('Todas');
    setChannel('');
    setFilter('');
    navigate(`/app/inbox?id=${conversationId}`);
    setNewConversation(false);
  }

  return (
    <section className="inbox-page" aria-label="Inbox">
      <aside className={`conversation-sidebar ${selectedId ? 'mobile-hide-list' : ''}`} aria-label="Lista de conversas">
        <div className="conversation-toolbar">
          <div className="conversation-title"><div><h1>Inbox</h1><p>{queueCount} {queueCount === 1 ? 'conversa aguardando' : 'conversas aguardando'}</p></div>
            <Button title="Nova conversa" aria-label="Nova conversa" onClick={() => setNewConversation(true)} size="icon"><Plus /></Button>
          </div>
          <SearchInput label="Buscar conversas" placeholder="Buscar conversas…" value={filter} onChange={setFilter} />
          <Select value={channel} onChange={(event) => setChannel(event.target.value)} aria-label="Filtrar por canal">
            <option value="">Todos os canais</option>{channels.map((item) => <option key={item}>{item}</option>)}
          </Select>
        </div>
        <div className="conversation-tabs" aria-label="Filas">
          {tabs.map((item) => (
            <button type="button" key={item} aria-pressed={tab === item} onClick={() => { setTab(item); setParams({}); }}>{item}</button>
          ))}
        </div>
        <div className="conversation-list">
          {shown.map((conversation) => {
            const person = data.contacts.find((item) => item.id === conversation.contactId);
            const last = lastMessage(conversation);
            return <Link key={conversation.id} to={`/app/inbox?id=${conversation.id}`}
              className={`conversation-item ${conversation.id === selected?.id ? 'current' : ''}`}
              aria-current={conversation.id === selected?.id ? 'true' : undefined}
              onClick={() => selectConversation(conversation)}>
              <span className="conversation-avatar"><Avatar name={person?.name ?? 'Contato'} /><span><ChannelIcon channel={conversation.channel} size={12} /></span></span>
              <span className="conversation-item-content">
                <span className="conversation-item-heading"><strong>{person?.name ?? 'Contato'}</strong>
                  <time>{last ? (last.day === dayAt() ? last.time : formatDay(last.day, { day: '2-digit', month: '2-digit' })) : ''}</time>
                </span>
                <span className="conversation-item-preview"><span>{last?.body ?? 'Conversa iniciada'}</span>{conversation.unread > 0 && <small aria-label={`${conversation.unread} não lidas`}>{conversation.unread}</small>}</span>
              </span>
            </Link>;
          })}
          {!shown.length && <Empty title="Nenhuma conversa" description="Tente outro filtro." />}
        </div>
        <div className="conversation-footer">{shown.length} {shown.length === 1 ? 'conversa' : 'conversas'}</div>
      </aside>

      {selected && contact
        ? <Thread key={selected.id} conversation={selected} contact={contact} hasSelection={Boolean(selectedId)} onToggleContact={() => setPanel((current) => {
          if (current === 'open') return 'closed';
          if (current === 'closed') return 'open';
          return window.matchMedia('(min-width: 1101px)').matches ? 'closed' : 'open';
        })} />
        : <div className="thread no-thread"><Empty title="Escolha uma conversa" description="O histórico e as mensagens aparecem aqui." icon="ChatCircle" /></div>}

      {contact && selected && panel !== 'closed' && <aside className={`contact-panel ${panel === 'open' ? 'contact-panel-expanded' : ''}`} aria-label="Dados do contato">
        <div className="contact-panel-title"><strong>Contato</strong><Button variant="ghost" size="icon" title="Fechar detalhes" aria-label="Fechar detalhes" onClick={() => setPanel('closed')}><Info /></Button></div>
        <div className="contact-panel-identity">
          <Avatar name={contact.name} size="large" /><strong>{contact.name}</strong>
          <span className="muted">{contact.company || 'Contato do CRM'}</span>
          <Button variant="outline" size="sm" asChild><Link to={`/app/contacts/${contact.id}`}>Ver contato <ArrowSquareOut /></Link></Button>
        </div>
        <div className="contact-section">
          <h3>Dados de contato</h3>
          <p><Phone size={15} />{contact.phone || 'Sem telefone'}</p>
          <p><EnvelopeSimple size={15} />{contact.email || 'Sem e-mail'}</p>
          <p><ChannelIcon channel={selected.channel} />{selected.channel}</p>
        </div>
        <div className="contact-section"><h3>Etiquetas</h3><div className="chips">
          {contact.tags.length ? contact.tags.map((label) => <Badge key={label}>{label}</Badge>) : <span className="muted">Sem etiquetas</span>}
        </div></div>
        <div className="contact-section"><h3>Negócios</h3>
          {data.deals.filter((deal) => deal.contactId === contact.id).map((deal) => <Link className="related-deal" to={`/app/pipelines/${deal.pipelineId}`} key={deal.id}><strong>{deal.name}</strong><span className="muted">{deal.stage}</span></Link>)}
          {!data.deals.some((deal) => deal.contactId === contact.id) && <p className="muted">Sem negócios vinculados</p>}
        </div>
        {contact.notes && <div className="contact-section"><h3>Observações</h3><p className="contact-notes">{contact.notes}</p></div>}
      </aside>}

      {newConversation && <Modal title="Nova conversa" onClose={() => setNewConversation(false)}>
        <EditForm onSave={createConversation} onClose={() => setNewConversation(false)} submit="Iniciar conversa">
          <Field label="Contato"><ContactSelect contacts={data.contacts} required /></Field>
          <Field label="Canal"><ChannelSelect /></Field>
        </EditForm>
      </Modal>}
    </section>
  );
}

function Thread({ conversation, contact, hasSelection, onToggleContact }: {
  conversation: Conversation;
  contact: Contact;
  hasSelection: boolean;
  onToggleContact: () => void;
}) {
  const { data, setData, notify } = useDemo();
  const timeline = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState(false);
  const [quickReplies, setQuickReplies] = useState(false);
  const [transfer, setTransfer] = useState(false);
  const isClosed = conversation.queue === 'Encerradas';

  useEffect(() => { if (timeline.current) timeline.current.scrollTop = timeline.current.scrollHeight; }, [conversation.messages]);

  function updateConversation(patch: Partial<Conversation>, feedback: string) {
    setData((previous) => ({
      ...previous,
      conversations: previous.conversations.map((item) => item.id === conversation.id ? { ...item, ...patch } : item),
    }));
    notify(feedback);
  }

  function transition(queue: Queue, owner: string, feedback: string) {
    updateConversation({ queue, owner, unread: 0, closedOn: queue === 'Encerradas' ? dayAt() : undefined }, feedback);
  }

  function send() {
    const body = draft.trim();
    if (!body || isClosed) return;
    const message = { id: newId(), kind: note ? 'note' as const : 'out' as const, body, day: dayAt(), time: clock() };
    setData((previous) => ({
      ...previous,
      conversations: previous.conversations.map((item) => item.id === conversation.id ? { ...item, unread: 0, messages: [...item.messages, message] } : item),
    }));
    setDraft('');
    notify(note ? 'Nota adicionada.' : 'Mensagem registrada na demo.');
    composer.current?.focus();
  }

  return (
    <div className={`thread ${hasSelection ? 'mobile-open-thread' : ''}`}>
      <header className="thread-header">
        <Button className="inbox-return" variant="ghost" size="icon" asChild><Link to="/app/inbox" aria-label="Voltar às conversas"><ArrowLeft /></Link></Button>
        <Avatar name={contact.name} />
        <div className="thread-name"><h2>{contact.name}</h2><span><ChannelIcon channel={conversation.channel} />{conversation.channel}<span className="thread-owner">· {conversation.owner || 'Sem responsável'}</span></span></div>
        <div className="thread-actions">
          {conversation.queue === 'Fila' || conversation.queue === 'Com a IA'
            ? <Button size="sm" variant="outline" aria-label="Assumir conversa" onClick={() => transition('Minhas', team[0], 'Conversa assumida.')}><UserPlus /><span>Assumir</span></Button>
            : <Status value={conversation.queue === 'Minhas' ? 'Em atendimento' : 'Encerrada'} />}
          <Button title="Transferir conversa" aria-label="Transferir conversa" size="icon" variant="ghost" onClick={() => setTransfer(true)} disabled={isClosed}><UserPlus /></Button>
          <Button title="Detalhes do contato" aria-label="Detalhes do contato" size="icon" variant="ghost" onClick={onToggleContact}><Info /></Button>
        </div>
      </header>
      <div className="thread-timeline" ref={timeline} aria-label="Histórico da conversa">
        {conversation.messages.length ? conversation.messages.map((item, index) => (
          <Fragment key={item.id}>
            {item.day !== conversation.messages[index - 1]?.day && <div className="day-separator"><span>{dayLabel(item.day)}</span></div>}
            <div className={`message message-${item.kind}`}>
              {item.kind === 'note' && <strong>Nota interna</strong>}
              <p>{item.body}</p>
              <span className="message-time">{item.time}{item.kind === 'out' && <Checks size={14} aria-label="Registrada na demo" />}</span>
            </div>
          </Fragment>
        )) : <Empty title="Histórico vazio" description="Escreva a primeira mensagem para este contato." icon="ChatCircle" />}
      </div>
      <div className="composer">
        {isClosed
          ? <div className="composer-closed"><CheckCircle size={18} /> Conversa encerrada
            <Button size="sm" variant="outline" onClick={() => transition('Minhas', team[0], 'Conversa reaberta.')}>Reabrir conversa</Button></div>
          : <>
            <div className="composer-tools">
              <button type="button" aria-pressed={!note} onClick={() => setNote(false)}><ChatCircle size={16} /> Mensagem</button>
              <button type="button" aria-pressed={note} onClick={() => setNote(true)}><FileText size={16} /> Nota interna</button>
              <Button size="sm" variant="ghost" title="Respostas rápidas" aria-label="Respostas rápidas" className="quick-reply-button" onClick={() => setQuickReplies(true)}><FileText /><span>Respostas rápidas</span></Button>
            </div>
            <form onSubmit={(event) => { event.preventDefault(); send(); }}>
              <Textarea ref={composer} rows={2} value={draft} onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }}
                aria-label={note ? 'Escrever nota interna' : 'Escrever mensagem'}
                placeholder={note ? 'Escreva uma nota para a equipe…' : 'Escreva uma mensagem…'} />
              <div className="composer-bottom">
                <Button type="button" size="sm" variant="ghost" onClick={() => transition('Encerradas', conversation.owner, 'Conversa encerrada.')}><Check /> Encerrar conversa</Button>
                <Button type="submit" size="sm" disabled={!draft.trim()}><PaperPlaneTilt /> {note ? 'Adicionar nota' : 'Enviar'}</Button>
              </div>
            </form>
          </>}
      </div>

      {transfer && <Modal title="Transferir conversa" description={`Selecione quem atende ${contact.name}.`} onClose={() => setTransfer(false)}>
        <EditForm onClose={() => setTransfer(false)} submit="Transferir" onSave={(form) => {
          const owner = value(form, 'owner');
          transition('Minhas', owner, `Conversa transferida para ${owner}.`);
          setTransfer(false);
        }}><Field label="Responsável"><OwnerSelect selected={conversation.owner || team[0]} /></Field></EditForm>
      </Modal>}
      {quickReplies && <Modal title="Respostas rápidas" onClose={() => setQuickReplies(false)}>
        <div className="quick-replies">{(data.rows[templatesPath] ?? modules[templatesPath].rows).map((reply) => (
          <button type="button" className="related-deal" key={reply.id} onClick={() => {
            setDraft((current) => [current, reply.detail].filter(Boolean).join('\n'));
            setQuickReplies(false);
            requestAnimationFrame(() => composer.current?.focus());
          }}><strong>{reply.name}</strong><span className="muted">{reply.detail}</span></button>
        ))}<Link className="text-link" to={templatesPath}>Gerenciar respostas rápidas</Link></div>
      </Modal>}
    </div>
  );
}

export function AttentionPage({ radar = false }: { radar?: boolean }) {
  const { data } = useDemo();
  const [channel, setChannel] = useState('');
  const columns = radar ? ['Fila', 'Minhas', 'Com a IA'] as const : ['Fila', 'Minhas', 'Encerradas'] as const;
  const headings = ['Aguardando atendimento', 'Em atendimento', radar ? 'Com a IA' : 'Encerradas hoje'];
  return <div className="page">
    <PageHeader icon={radar ? 'ClockCountdown' : 'Headset'} title={radar ? 'Radar' : 'Painel de atendimento'}
      description={radar ? 'Acompanhe as conversas abertas e retome quem está esperando.' : 'Acompanhe o atendimento por fila e canal.'}
      actions={<Select aria-label="Filtrar por canal" value={channel} onChange={(event) => setChannel(event.target.value)}><option value="">Todos os canais</option>{channels.map((item) => <option key={item}>{item}</option>)}</Select>} />
    <div className="attention-grid">{columns.map((queue, index) => {
      const conversations = data.conversations.filter((item) => item.queue === queue && (!channel || channel === item.channel)
        && (queue !== 'Encerradas' || item.closedOn === dayAt()));
      return <section className="panel" key={queue}>
        <header className="panel-heading"><h2>{headings[index]}</h2><Badge>{conversations.length}</Badge></header>
        {conversations.map((item) => {
          const person = data.contacts.find((contact) => contact.id === item.contactId);
          if (!person) return null;
          return <Link to={`/app/inbox?id=${item.id}`} className="attention-item" key={item.id}>
            <Avatar name={person.name} size="small" /><span><strong>{person.name}</strong><small>{lastMessage(item)?.body ?? 'Conversa iniciada'}</small></span>
            {queue === 'Com a IA' ? <Robot size={17} /> : <Clock size={17} />}
          </Link>;
        })}
        {!conversations.length && <Empty title="Nenhuma conversa nesta fila" />}
      </section>;
    })}</div>
  </div>;
}
