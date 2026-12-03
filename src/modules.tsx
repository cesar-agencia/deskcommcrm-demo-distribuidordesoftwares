import { ArrowRight } from '@phosphor-icons/react/dist/icons/ArrowRight';
import { Check } from '@phosphor-icons/react/dist/icons/Check';
import { Moon } from '@phosphor-icons/react/dist/icons/Moon';
import { PencilSimple } from '@phosphor-icons/react/dist/icons/PencilSimple';
import { Plus } from '@phosphor-icons/react/dist/icons/Plus';
import { Sun } from '@phosphor-icons/react/dist/icons/Sun';
import { useState } from 'react';
import { Link } from 'react-router';
import { matches, newId } from './data';
import type { Contact, Row } from './data';
import { modules, preferences } from './modules-data';
import { destination, destinations, hubs } from './navigation';
import { useDemo } from './store';
import { Badge } from './upstream/ui/badge';
import { Button } from './upstream/ui/button';
import { Input } from './upstream/ui/input';
import { Textarea } from './upstream/ui/textarea';
import { EditForm, Empty, Field, Icon, Modal, PageHeader, SearchInput, Select, Status, value } from './ui';
import type { NavMetadata } from './upstream/navigation';

export function ModulePage({ path }: { path: string }) {
  const { data, setData, notify } = useDemo();
  const definition = modules[path];
  const meta = destination(path);
  const [filter, setFilter] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const editRow = editing && editing !== 'new' ? editing : undefined;
  const rows = data.rows[path] ?? definition.rows;
  const shown = rows.filter((row) => (!status || status === row.status) && matches(filter, row.name, row.detail));
  const back = { crm: { href: '/app/crm', label: 'CRM' }, ia: { href: '/app/ai', label: 'Agente de IA' },
    analise: { href: '/app/analise', label: 'Análise' }, organizacao: { href: '/app/settings', label: 'Configurações' } };
  const group = meta.group as keyof typeof back;

  function save(form: FormData) {
    const name = value(form, 'name');
    if (!name) { notify(`Preencha o campo ${definition.columns[0]}.`); return; }
    const row = { id: editRow?.id ?? newId(), name, detail: value(form, 'detail'), status: value(form, 'status') };
    setData((previous) => {
      const entries = previous.rows[path] ?? definition.rows;
      const next = editRow ? entries.map((item) => item.id === editRow.id ? row : item) : [row, ...entries];
      return { ...previous, rows: { ...previous.rows, [path]: next } };
    });
    notify(editRow ? 'Registro atualizado.' : 'Registro criado.');
    setEditing(null);
  }

  function updateStatus(row: Row, next: string, feedback = 'Situação atualizada.') {
    setData((previous) => ({
      ...previous, rows: { ...previous.rows, [path]: (previous.rows[path] ?? definition.rows).map((item) => item.id === row.id ? { ...item, status: next } : item) },
    }));
    notify(feedback);
  }

  function addProspect(row: Row) {
    const contact: Contact = { id: newId(), name: row.name, company: row.name, email: '', phone: '', notes: row.detail, tags: ['Prospecção'] };
    setData((previous) => ({
      ...previous, contacts: [contact, ...previous.contacts],
      rows: { ...previous.rows, [path]: (previous.rows[path] ?? definition.rows).map((item) => item.id === row.id ? { ...item, status: 'No CRM' } : item) },
    }));
    notify('Empresa adicionada aos contatos.');
  }

  return <div className="page">
    <PageHeader title={meta.label} icon={meta.icon} description={meta.description} back={back[group]}
      actions={definition.create && <Button onClick={() => setEditing('new')}><Plus /> {definition.create}</Button>} />
    <section className="panel">
      <div className="panel-toolbar">
        <SearchInput label={`Buscar em ${meta.label}`} placeholder={definition.prospecting ? 'Buscar empresa, segmento ou cidade' : 'Buscar registros…'} value={filter} onChange={setFilter} />
        {definition.statuses.length > 1 && <Select aria-label="Filtrar por situação" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Todas as situações</option>{definition.statuses.map((item) => <option key={item}>{item}</option>)}</Select>}
      </div>
      {shown.length ? <div className="table-scroll"><table className="data-table">
        <thead><tr><th>{definition.columns[0]}</th><th>{definition.columns[1]}</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead>
        <tbody>{shown.map((row) => {
          const action = definition.action;
          const reverse = definition.reverse;
          return <tr key={row.id}><td><strong>{row.name}</strong></td><td className="row-detail">{row.detail}</td><td><Status value={row.status} /></td>
            <td><div className="row-actions">
              {definition.prospecting && (row.status === 'Disponível'
                ? <Button variant="outline" size="sm" onClick={() => addProspect(row)}>Adicionar ao CRM</Button>
                : <Link className="text-link" to={`/app/contacts?q=${encodeURIComponent(row.name)}`}>Ver no CRM</Link>)}
              {action?.when.includes(row.status) && <Button variant="outline" size="sm" onClick={() => updateStatus(row, action.next, action.feedback)}>{action.label}</Button>}
              {reverse?.when.includes(row.status) && <Button variant="ghost" size="sm" onClick={() => updateStatus(row, reverse.next)}>{reverse.label}</Button>}
              {definition.create && <Button variant="ghost" size="icon" title="Editar" aria-label={`Editar ${row.name}`} onClick={() => setEditing(row)}><PencilSimple /></Button>}
            </div></td>
          </tr>;
        })}</tbody>
      </table></div> : <Empty title="Nenhum registro encontrado" description="Altere os filtros para ver outros resultados." />}
      <div className="panel-footer">{shown.length} {shown.length === 1 ? 'registro' : 'registros'}</div>
    </section>
    {editing && <Modal title={editRow ? `Editar ${editRow.name}` : definition.create ?? 'Novo registro'} onClose={() => setEditing(null)}>
      <EditForm onSave={save} onClose={() => setEditing(null)}>
        <Field label={definition.columns[0]}><Input name="name" required defaultValue={editRow?.name} /></Field>
        <Field label={definition.columns[1]}>{definition.textarea ? <Textarea name="detail" rows={4} required defaultValue={editRow?.detail} /> : <Input name="detail" defaultValue={editRow?.detail} />}</Field>
        <Field label="Situação"><Select name="status" defaultValue={editRow?.status ?? definition.statuses[0]}>{definition.statuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
      </EditForm>
    </Modal>}
  </div>;
}

export function PreferencesPage({ path }: { path: string }) {
  const { data, setData, notify } = useDemo();
  const entry = destination(path);
  const fields = preferences[path];
  const current = data.settings[path] ?? {};

  function save(form: FormData) {
    const settings = Object.fromEntries(fields.map((field) => [field.label, value(form, field.label)]));
    setData((previous) => ({ ...previous, settings: { ...previous.settings, [path]: settings } }));
    notify('Preferências salvas neste navegador.');
  }

  return <div className="page">
    <PageHeader title={entry.label} icon={entry.icon} description={entry.description} back={{ href: '/app/settings', label: 'Configurações' }} />
    <section className="panel detail-panel preference-panel">
      <form className="edit-form" onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
        {fields.map((field) => {
          const initial = current[field.label] ?? field.value;
          if (field.checkbox) return <label className="task-check setting-checkbox" key={field.label}><input type="checkbox" name={field.label} defaultChecked={initial === 'on'} />{field.label}</label>;
          return <Field label={field.label} key={field.label}>
            {field.options ? <Select name={field.label} defaultValue={initial}>{field.options.map((item) => <option key={item}>{item}</option>)}</Select>
              : <Input name={field.label} defaultValue={initial} />}
          </Field>;
        })}
        <div className="form-actions"><Button type="submit"><Check /> Salvar preferências</Button></div>
      </form>
    </section>
  </div>;
}

export function AppearancePage() {
  const { data, setData } = useDemo();
  return <div className="page">
    <PageHeader title="Aparência" icon="Gear" description="Escolha o tema para usar neste navegador." back={{ href: '/app/settings', label: 'Configurações' }} />
    <div className="theme-options">{(['light', 'dark'] as const).map((theme) => <button type="button" className="panel theme-option" aria-pressed={data.theme === theme} key={theme} onClick={() => setData((previous) => ({ ...previous, theme }))}>
      <span className={`theme-swatch theme-swatch-${theme}`} aria-hidden="true"><span /><span /><span /></span>
      <span className="theme-option-label">{theme === 'light' ? <><Sun size={18} /> Claro</> : <><Moon size={18} /> Escuro</>}{data.theme === theme && <Check size={18} />}</span>
    </button>)}</div>
  </div>;
}

export function HubPage({ path }: { path: keyof typeof hubs }) {
  const [filter, setFilter] = useState('');
  const hub = hubs[path];
  const sections = new Map<string, NavMetadata[]>();
  for (const item of destinations) {
    if (item.group !== hub.group || item.href === '/app/ajuda' || !matches(filter, item.label, item.description)) continue;
    const name = item.section ?? hub.title;
    sections.set(name, [...(sections.get(name) ?? []), item]);
  }
  return <div className="page">
    <PageHeader title={hub.title} icon={hub.icon} description={hub.description} />
    <div className="board-toolbar"><SearchInput value={filter} onChange={setFilter} label={`Buscar em ${hub.title}`} /></div>
    <div className="hub-sections">{[...sections].map(([section, entries]) => <section key={section}>
      <h2>{section}</h2><div className="hub-grid">{entries.map((entry) => <Link className="module-card" to={entry.href} key={entry.href}>
        <span className="page-icon"><Icon name={entry.icon} size={20} /></span><div><strong>{entry.label}</strong><p>{entry.description}</p></div><ArrowRight size={17} />
      </Link>)}</div>
    </section>)}</div>
    {sections.size === 0 && <Empty title="Nenhuma área encontrada" />}
  </div>;
}

export function HelpPage() {
  return <div className="page">
    <PageHeader title="Ajuda" icon="Headset" description="Veja como explorar o DeskcommCRM nesta demonstração." />
    <section className="panel detail-panel preference-panel">
      <h2>Primeiros passos</h2>
      <Link className="related-deal" to="/app/inbox"><strong>Responder no Inbox</strong><span className="muted">Abra uma conversa, assuma o atendimento e envie uma mensagem fictícia.</span></Link>
      <Link className="related-deal" to="/app/kanban"><strong>Mover um negócio</strong><span className="muted">Abra o quadro de Vendas e arraste um cartão ou altere a etapa pelo editor.</span></Link>
      <Link className="related-deal" to="/app/ai/agents"><strong>Testar um agente</strong><span className="muted">Abra a configuração de um agente e simule uma resposta.</span></Link>
      <div className="line-detail"><Badge>DEMO</Badge> As alterações ficam no navegador. Use o menu do perfil para restaurar os dados fictícios.</div>
    </section>
  </div>;
}
