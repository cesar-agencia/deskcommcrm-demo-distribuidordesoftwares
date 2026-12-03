import { ArrowRight } from '@phosphor-icons/react/dist/icons/ArrowRight';
import { ArrowSquareOut } from '@phosphor-icons/react/dist/icons/ArrowSquareOut';
import { ChatCircle } from '@phosphor-icons/react/dist/icons/ChatCircle';
import { DownloadSimple } from '@phosphor-icons/react/dist/icons/DownloadSimple';
import { PencilSimple } from '@phosphor-icons/react/dist/icons/PencilSimple';
import { Plus } from '@phosphor-icons/react/dist/icons/Plus';
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { downloadCsv } from './csv';
import { brl, dayAt, matches, newId } from './data';
import type { Contact, Deal, Pipeline } from './data';
import { useDemo } from './store';
import { Badge } from './upstream/ui/badge';
import { Button } from './upstream/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './upstream/ui/card';
import { Input } from './upstream/ui/input';
import { Textarea } from './upstream/ui/textarea';
import { Avatar, ContactSelect, EditForm, Empty, Field, Modal, OwnerSelect, PageHeader, SearchInput, Select, Status, value } from './ui';

function ContactEditor({ contact, onClose }: { contact?: Contact; onClose: () => void }) {
  const { setData, notify } = useDemo();

  function save(form: FormData) {
    const name = value(form, 'name');
    if (!name) { notify('Informe o nome do contato.'); return; }
    const entry: Contact = {
      id: contact?.id ?? newId(), name, company: value(form, 'company'), email: value(form, 'email'),
      phone: value(form, 'phone'), notes: value(form, 'notes'),
      tags: [...new Set(value(form, 'tags').split(',').map((tag) => tag.trim()).filter(Boolean))],
    };
    setData((previous) => ({
      ...previous, contacts: contact ? previous.contacts.map((item) => item.id === contact.id ? entry : item) : [entry, ...previous.contacts],
    }));
    notify(contact ? 'Contato atualizado.' : 'Contato criado.');
    onClose();
  }

  return <Modal title={contact ? 'Editar contato' : 'Novo contato'} onClose={onClose}>
    <EditForm onClose={onClose} onSave={save}>
      <Field label="Nome"><Input name="name" defaultValue={contact?.name} required /></Field>
      <Field label="Empresa"><Input name="company" defaultValue={contact?.company} /></Field>
      <div className="form-split">
        <Field label="E-mail"><Input type="email" name="email" defaultValue={contact?.email} /></Field>
        <Field label="Telefone"><Input type="tel" name="phone" defaultValue={contact?.phone} /></Field>
      </div>
      <Field label="Etiquetas (separadas por vírgula)"><Input name="tags" defaultValue={contact?.tags.join(', ')} /></Field>
      <Field label="Observações"><Textarea name="notes" rows={3} defaultValue={contact?.notes} /></Field>
    </EditForm>
  </Modal>;
}

export function ContactsPage() {
  const { data } = useDemo();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(() => params.get('q') ?? '');
  const [tag, setTag] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Contact | 'new' | null>(null);
  const tags = Array.from(new Set(data.contacts.flatMap((contact) => contact.tags))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const shown = data.contacts.filter((contact) => (!tag || contact.tags.includes(tag)) && matches(filter, contact.name, contact.company, contact.email, contact.phone));
  const pageSize = 20;
  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const currentPage = Math.min(page, pages - 1);
  return <div className="page">
    <PageHeader icon="Users" title="Contatos" description="Gerencie as pessoas do outro lado das conversas."
      actions={<Button onClick={() => setEditing('new')}><Plus /> Novo contato</Button>} />
    <section className="panel">
      <div className="panel-toolbar">
        <SearchInput label="Buscar contatos" placeholder="Nome, empresa, e-mail ou telefone" value={filter} onChange={(query) => { setFilter(query); setPage(0); }} />
        <Select aria-label="Filtrar por etiqueta" value={tag} onChange={(event) => { setTag(event.target.value); setPage(0); }}>
          <option value="">Todas as etiquetas</option>{tags.map((label) => <option key={label}>{label}</option>)}
        </Select>
        <Button variant="outline" size="sm" className="toolbar-end" onClick={() => downloadCsv('deskcomm-contatos-demo.csv', [
          ['Nome', 'Empresa', 'E-mail', 'Telefone', 'Etiquetas'],
          ...shown.map((contact) => [contact.name, contact.company, contact.email, contact.phone, contact.tags.join(', ')]),
        ])} disabled={!shown.length}><DownloadSimple /> Exportar CSV</Button>
      </div>
      {shown.length ? <div className="table-scroll"><table className="data-table">
        <thead><tr><th>Nome</th><th>Empresa</th><th>Telefone</th><th>Etiquetas</th><th><span className="sr-only">Ações</span></th></tr></thead>
        <tbody>{shown.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((contact) => <tr key={contact.id}>
          <td><Link to={`/app/contacts/${contact.id}`} className="identity-link"><Avatar name={contact.name} size="small" /><span><strong>{contact.name}</strong><small>{contact.email || 'Sem e-mail'}</small></span></Link></td>
          <td>{contact.company || '—'}</td><td>{contact.phone || '—'}</td>
          <td><div className="chips">{contact.tags.map((label) => <Badge key={label}>{label}</Badge>)}</div></td>
          <td><Button title="Editar contato" aria-label={`Editar ${contact.name}`} variant="ghost" size="icon" onClick={() => setEditing(contact)}><PencilSimple /></Button></td>
        </tr>)}</tbody>
      </table></div> : <Empty title="Nenhum contato encontrado" description="Altere a busca ou cadastre um novo contato." icon="Users" />}
      <div className="panel-footer page-controls"><span>{shown.length} de {data.contacts.length} contatos</span>{pages > 1 && <div className="toolbar">
        <Button size="sm" variant="outline" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Anterior</Button>
        <span>Página {currentPage + 1} de {pages}</span>
        <Button size="sm" variant="outline" disabled={currentPage + 1 === pages} onClick={() => setPage(currentPage + 1)}>Próxima</Button>
      </div>}</div>
    </section>
    {editing && <ContactEditor contact={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
  </div>;
}

export function ContactPage() {
  const { id } = useParams();
  const { data } = useDemo();
  const [editing, setEditing] = useState(false);
  const contact = data.contacts.find((item) => item.id === id);
  if (!contact) return <div className="page"><Empty title="Contato indisponível"><Link className="text-link" to="/app/contacts">Voltar para contatos</Link></Empty></div>;
  const conversations = data.conversations.filter((item) => item.contactId === contact.id);
  const deals = data.deals.filter((item) => item.contactId === contact.id);
  const tasks = data.tasks.filter((item) => item.contactId === contact.id);

  return <div className="page">
    <PageHeader title={contact.name} icon="UserCircle" description={contact.company} back={{ href: '/app/contacts', label: 'Contatos' }}
      actions={<Button onClick={() => setEditing(true)}><PencilSimple /> Editar contato</Button>} />
    <div className="detail-grid">
      <section className="panel detail-panel"><h2>Dados do contato</h2><dl><dt>E-mail</dt><dd>{contact.email || '—'}</dd><dt>Telefone</dt><dd>{contact.phone || '—'}</dd><dt>Empresa</dt><dd>{contact.company || '—'}</dd></dl>
        <div className="chips">{contact.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
        <h3>Observações</h3><p className="muted">{contact.notes || 'Sem observações'}</p>
      </section>
      <section className="panel detail-panel"><h2>Conversas</h2>
        {conversations.map((conversation) => <Link to={`/app/inbox?id=${conversation.id}`} className="related-deal" key={conversation.id}>
          <strong><ChatCircle size={17} /> {conversation.channel}</strong><span className="muted">{conversation.queue} <ArrowSquareOut size={13} /></span>
        </Link>)}
        {!conversations.length && <p className="muted">Nenhuma conversa vinculada.</p>}
        <h2>Negócios e tarefas</h2>
        {deals.map((deal) => <Link to={`/app/pipelines/${deal.pipelineId}`} key={deal.id} className="related-deal"><strong>{deal.name}</strong><span className="muted">{deal.stage} · {brl.format(deal.value)}</span></Link>)}
        {tasks.map((task) => <Link to="/app/tasks" key={task.id} className="related-deal"><strong>{task.name}</strong><span className="muted">{task.status}</span></Link>)}
        {!deals.length && !tasks.length && <p className="muted">Sem negócios ou tarefas.</p>}
      </section>
    </div>
    {editing && <ContactEditor contact={contact} onClose={() => setEditing(false)} />}
  </div>;
}

function PipelineEditor({ pipeline, onClose }: { pipeline?: Pipeline; onClose: () => void }) {
  const { setData, notify } = useDemo();
  const navigate = useNavigate();

  function save(form: FormData) {
    const name = value(form, 'name');
    const stages = [...new Set(value(form, 'stages').split(',').map((stage) => stage.trim()).filter(Boolean))];
    if (!name || !stages.length) { notify('Informe o nome e pelo menos uma etapa.'); return; }
    const entry: Pipeline = { id: pipeline?.id ?? newId(), description: value(form, 'description'), name, stages };
    setData((previous) => ({
      ...previous, pipelines: pipeline ? previous.pipelines.map((item) => item.id === pipeline.id ? entry : item) : [...previous.pipelines, entry],
      deals: pipeline ? previous.deals.map((item) => item.pipelineId === pipeline.id && !stages.includes(item.stage)
        ? { ...item, stage: stages[0], wonOn: stages[0] === 'Ganho' ? item.wonOn ?? dayAt() : undefined }
        : item) : previous.deals,
    }));
    notify(pipeline ? 'Funil atualizado.' : 'Funil criado.');
    onClose();
    if (!pipeline) navigate(`/app/pipelines/${entry.id}`);
  }

  return <Modal title={pipeline ? 'Editar funil' : 'Novo funil'} description={pipeline ? 'Negócios em etapas removidas passam para a primeira etapa.' : undefined} onClose={onClose}>
    <EditForm onSave={save} onClose={onClose}>
      <Field label="Nome do funil"><Input name="name" required defaultValue={pipeline?.name} /></Field>
      <Field label="Descrição"><Textarea name="description" defaultValue={pipeline?.description} rows={2} /></Field>
      <Field label="Etapas (separadas por vírgula)"><Input name="stages" required defaultValue={pipeline?.stages.join(', ') ?? 'Entrada, Qualificação, Proposta, Negociação, Ganho'} /></Field>
    </EditForm>
  </Modal>;
}

export function PipelinesPage() {
  const { data } = useDemo();
  const [editing, setEditing] = useState(false);
  return <div className="page">
    <PageHeader title="Funis" icon="Kanban" description="Organize os negócios pelas etapas do seu processo de venda."
      actions={<Button onClick={() => setEditing(true)}><Plus /> Novo funil</Button>} />
    <div className="card-grid">
      {data.pipelines.map((pipeline) => {
        const deals = data.deals.filter((item) => item.pipelineId === pipeline.id);
        return <Card className="demo-card" key={pipeline.id}>
          <CardHeader><CardTitle>{pipeline.name}</CardTitle><CardDescription>{pipeline.description || 'Acompanhe os negócios deste funil.'}</CardDescription></CardHeader>
          <CardContent><div className="chips"><Badge>{pipeline.stages.length} etapas</Badge><Badge variant="neutral">{deals.length} negócios</Badge></div>
            <Button className="mt-4" variant="outline" asChild><Link to={`/app/pipelines/${pipeline.id}`}>Abrir quadro <ArrowRight /></Link></Button></CardContent>
        </Card>;
      })}
    </div>
    {editing && <PipelineEditor onClose={() => setEditing(false)} />}
  </div>;
}

export function BoardPage() {
  const { id } = useParams();
  const { data, setData, notify } = useDemo();
  const [filter, setFilter] = useState('');
  const [owner, setOwner] = useState('');
  const [editing, setEditing] = useState<{ stage: string; deal?: Deal } | null>(null);
  const [pipelineEditor, setPipelineEditor] = useState(false);
  const [dropStage, setDropStage] = useState('');
  const dragged = useRef<string | null>(null);
  const pipeline = data.pipelines.find((item) => item.id === id);
  if (!pipeline) return <div className="page"><Empty title="Funil indisponível"><Link className="text-link" to="/app/kanban">Voltar para funis</Link></Empty></div>;
  const pipelineId = pipeline.id;
  const owners = [...new Set(data.deals.filter((deal) => deal.pipelineId === pipelineId).map((deal) => deal.owner))];
  const deals = data.deals.filter((deal) => deal.pipelineId === pipelineId && (!owner || deal.owner === owner)
    && matches(filter, deal.name, data.contacts.find((person) => person.id === deal.contactId)?.name ?? ''));

  function moveDeal(dealId: string, stage: string) {
    const deal = data.deals.find((item) => item.id === dealId && item.pipelineId === pipelineId);
    if (!deal || deal.stage === stage) return;
    setData((previous) => ({ ...previous, deals: previous.deals.map((item) => item.id === dealId ? { ...item, stage, wonOn: stage === 'Ganho' ? dayAt() : undefined } : item) }));
    notify(`Negócio movido para ${stage}.`);
  }

  function saveDeal(form: FormData) {
    const name = value(form, 'name');
    if (!name) { notify('Informe o nome do negócio.'); return; }
    const existing = editing?.deal;
    const stage = value(form, 'stage');
    const deal: Deal = {
      id: existing?.id ?? newId(), pipelineId, name, contactId: value(form, 'contactId'), stage,
      value: Number(value(form, 'amount')), owner: value(form, 'owner'),
      wonOn: stage === 'Ganho' ? existing?.wonOn ?? dayAt() : undefined,
    };
    setData((previous) => ({ ...previous, deals: existing ? previous.deals.map((item) => item.id === existing.id ? deal : item) : [deal, ...previous.deals] }));
    setEditing(null);
    notify(existing ? 'Negócio atualizado.' : 'Negócio criado.');
  }

  return <div className="page board-page">
    <PageHeader title={pipeline.name} icon="Kanban" description={pipeline.description} back={{ href: '/app/kanban', label: 'Funis' }}
      actions={<><Button variant="outline" onClick={() => setPipelineEditor(true)}><PencilSimple /> Editar funil</Button><Button onClick={() => setEditing({ stage: pipeline.stages[0] })}><Plus /> Novo negócio</Button></>} />
    <div className="board-toolbar"><SearchInput label="Buscar negócios" placeholder="Buscar negócios…" value={filter} onChange={setFilter} />
      <Select aria-label="Filtrar por responsável" value={owner} onChange={(event) => setOwner(event.target.value)}>
        <option value="">Todos os responsáveis</option>{owners.map((person) => <option key={person}>{person}</option>)}
      </Select>
      <span className="muted">{deals.length} negócios · {brl.format(deals.reduce((total, deal) => total + deal.value, 0))}</span>
    </div>
    <div className="board">
      {pipeline.stages.map((stage, index) => {
        const items = deals.filter((deal) => deal.stage === stage);
        return <section key={stage} aria-label={stage} className={`board-column ${dropStage === stage ? 'board-column-over' : ''}`}
          onDragOver={(event) => {
            if (!dragged.current) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            setDropStage(stage);
          }}
          onDrop={(event) => {
            if (!dragged.current) return;
            event.preventDefault();
            moveDeal(dragged.current, stage);
            dragged.current = null;
            setDropStage('');
          }}>
          <header><div><span className={`stage-dot stage-${index % 5}`} /><h2>{stage}</h2><Badge variant="neutral">{items.length}</Badge></div>
            <Button variant="ghost" size="icon" aria-label={`Criar negócio em ${stage}`} onClick={() => setEditing({ stage })}><Plus /></Button></header>
          <p className="board-total">{brl.format(items.reduce((total, deal) => total + deal.value, 0))}</p>
          <div className="board-column-cards">{items.map((deal) => {
            const contact = data.contacts.find((person) => person.id === deal.contactId);
            return <button type="button" className="deal-card" key={deal.id} draggable
              onDragStart={(event) => {
                dragged.current = deal.id;
                event.dataTransfer.setData('text/plain', deal.id);
                event.dataTransfer.effectAllowed = 'move';
              }}
              onDragEnd={() => { dragged.current = null; setDropStage(''); }} onClick={() => setEditing({ stage: deal.stage, deal })}>
              <strong>{deal.name}</strong><span className="muted">{contact?.name || 'Sem contato'}</span><span className="deal-bottom"><span>{brl.format(deal.value)}</span><Avatar name={deal.owner} size="small" /></span>
            </button>;
          })}
          {!items.length && <p className="board-empty">Nenhum negócio</p>}</div>
        </section>;
      })}
    </div>
    {editing && <Modal title={editing.deal ? 'Editar negócio' : 'Novo negócio'} onClose={() => setEditing(null)}>
      <EditForm onSave={saveDeal} onClose={() => setEditing(null)}>
        <Field label="Nome"><Input name="name" required defaultValue={editing.deal?.name} /></Field>
        <Field label="Contato"><ContactSelect contacts={data.contacts} selected={editing.deal?.contactId} /></Field>
        <div className="form-split">
          <Field label="Valor em reais"><Input name="amount" type="number" min="0" step="0.01" defaultValue={editing.deal?.value ?? 0} required /></Field>
          <Field label="Etapa"><Select name="stage" defaultValue={editing.stage}>{pipeline.stages.map((stage) => <option key={stage}>{stage}</option>)}</Select></Field>
        </div>
        <Field label="Responsável"><OwnerSelect selected={editing.deal?.owner} /></Field>
      </EditForm>
    </Modal>}
    {pipelineEditor && <PipelineEditor pipeline={pipeline} onClose={() => setPipelineEditor(false)} />}
  </div>;
}

export function PipelineStagesPage() {
  const { data } = useDemo();
  return <div className="page"><PageHeader title="Etapas do funil" icon="Kanban" description="Consulte as etapas configuradas para cada funil." back={{ href: '/app/settings', label: 'Configurações' }} />
    <div className="card-grid">{data.pipelines.map((pipeline) => <section className="panel detail-panel" key={pipeline.id}><h2>{pipeline.name}</h2>
      <div className="chips">{pipeline.stages.map((stage) => <Status key={stage} value={stage} />)}</div>
      <Link className="text-link" to={`/app/pipelines/${pipeline.id}`}>Abrir quadro <ArrowRight size={16} /></Link>
    </section>)}</div>
  </div>;
}
