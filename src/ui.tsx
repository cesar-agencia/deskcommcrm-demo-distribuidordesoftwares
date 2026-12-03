import { ArrowLeft } from '@phosphor-icons/react/dist/icons/ArrowLeft';
import { ArrowRight } from '@phosphor-icons/react/dist/icons/ArrowRight';
import { Bell } from '@phosphor-icons/react/dist/icons/Bell';
import { Buildings } from '@phosphor-icons/react/dist/icons/Buildings';
import { CalendarBlank } from '@phosphor-icons/react/dist/icons/CalendarBlank';
import { ChartBar } from '@phosphor-icons/react/dist/icons/ChartBar';
import { ChartLineUp } from '@phosphor-icons/react/dist/icons/ChartLineUp';
import { ChatCircle } from '@phosphor-icons/react/dist/icons/ChatCircle';
import { CheckCircle } from '@phosphor-icons/react/dist/icons/CheckCircle';
import { ClipboardText } from '@phosphor-icons/react/dist/icons/ClipboardText';
import { ClockCountdown } from '@phosphor-icons/react/dist/icons/ClockCountdown';
import { Code } from '@phosphor-icons/react/dist/icons/Code';
import { Database } from '@phosphor-icons/react/dist/icons/Database';
import { FileText } from '@phosphor-icons/react/dist/icons/FileText';
import { Funnel } from '@phosphor-icons/react/dist/icons/Funnel';
import { Gear } from '@phosphor-icons/react/dist/icons/Gear';
import { Globe } from '@phosphor-icons/react/dist/icons/Globe';
import { Headset } from '@phosphor-icons/react/dist/icons/Headset';
import { Tray as Inbox } from '@phosphor-icons/react/dist/icons/Tray';
import { Kanban } from '@phosphor-icons/react/dist/icons/Kanban';
import { Lightning } from '@phosphor-icons/react/dist/icons/Lightning';
import { LinkSimple } from '@phosphor-icons/react/dist/icons/LinkSimple';
import { ListChecks } from '@phosphor-icons/react/dist/icons/ListChecks';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/icons/MagnifyingGlass';
import { Megaphone } from '@phosphor-icons/react/dist/icons/Megaphone';
import { Package } from '@phosphor-icons/react/dist/icons/Package';
import { Plugs } from '@phosphor-icons/react/dist/icons/Plugs';
import { Robot } from '@phosphor-icons/react/dist/icons/Robot';
import { Shield } from '@phosphor-icons/react/dist/icons/Shield';
import { Sparkle } from '@phosphor-icons/react/dist/icons/Sparkle';
import { Tag } from '@phosphor-icons/react/dist/icons/Tag';
import { UserCircle } from '@phosphor-icons/react/dist/icons/UserCircle';
import { Users } from '@phosphor-icons/react/dist/icons/Users';
import { WhatsappLogo } from '@phosphor-icons/react/dist/icons/WhatsappLogo';
import { InstagramLogo } from '@phosphor-icons/react/dist/icons/InstagramLogo';
import { X } from '@phosphor-icons/react/dist/icons/X';
import { useEffect, useId, useRef } from 'react';
import type { FormEvent, ReactNode, SelectHTMLAttributes } from 'react';
import { Link } from 'react-router';
import { Button } from './upstream/ui/button';
import { Input } from './upstream/ui/input';
import { Badge } from './upstream/ui/badge';
import { channels, team } from './data';
import type { Channel, Contact } from './data';
import { modules } from './modules-data';
import { useDemo } from './store';

const icons = {
  ArrowRight, Bell, Buildings, CalendarBlank, ChartBar, ChartLineUp, ChatCircle, CheckCircle,
  ClipboardText, ClockCountdown, Code, Database, FileText, Funnel, Gear, Globe, Headset,
  Inbox, Kanban, Lightning, LinkSimple, ListChecks, Megaphone, Package, Plugs, Robot, Shield,
  Sparkle, Tag, UserCircle, Users,
};

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const Glyph = icons[name as keyof typeof icons] ?? FileText;
  return <Glyph size={size} aria-hidden="true" />;
}

export function ChannelIcon({ channel, size = 15 }: { channel: Channel; size?: number }) {
  const Glyph = channel === 'WhatsApp' ? WhatsappLogo : channel === 'Instagram' ? InstagramLogo : Globe;
  return <Glyph size={size} className={`channel-icon channel-${channel.toLowerCase()}`} aria-hidden="true" />;
}

export function Avatar({ name, size = 'regular' }: { name: string; size?: 'small' | 'regular' | 'large' }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1) : ''].map((word) => word?.[0] ?? '').join('');
  const color = [...name].reduce((total, character) => total + character.charCodeAt(0), 0) % 5;
  return <span className={`avatar avatar-${size} avatar-tone-${color}`} aria-hidden="true">{initials}</span>;
}

export function Status({ value }: { value: string }) {
  const status = value.toLowerCase();
  const success = ['ativo', 'ativa', 'confirmado', 'conectado', 'concluída', 'concluído', 'ganho', 'aprovada', 'resolvido', 'executada'];
  const warning = ['fila', 'pendente', 'aguardando', 'em análise', 'atenção', 'em revisão', 'pausada', 'vencida'];
  const info = ['em andamento', 'com a ia', 'em execução', 'agendado', 'enviada', 'simulado'];
  const tone = success.includes(status) ? 'success' : warning.includes(status) ? 'warning' : info.includes(status) ? 'info' : 'neutral';
  return <Badge variant={tone} className="status-badge"><span aria-hidden="true" className="status-dot" />{value}</Badge>;
}

export function PageHeader({ icon, title, description, actions, back }: {
  icon: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="page-heading">
      {back && <Link className="back-link" to={back.href}><ArrowLeft size={15} />{back.label}</Link>}
      <div className="page-heading-row">
        <div className="page-heading-title">
          <span className="page-icon"><Icon name={icon} size={24} /></span>
          <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
        </div>
        {actions && <div className="toolbar">{actions}</div>}
      </div>
    </header>
  );
}

export function SearchInput({ value, onChange, label, placeholder = 'Buscar…' }: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
}) {
  return (
    <div className="search-input">
      <MagnifyingGlass size={17} aria-hidden="true" />
      <Input type="search" value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} placeholder={placeholder} />
    </div>
  );
}

export function Empty({ title, description, icon = 'Inbox', children }: {
  title: string;
  description?: string;
  icon?: string;
  children?: ReactNode;
}) {
  return <div className="empty"><span className="page-icon"><Icon name={icon} size={23} /></span><strong>{title}</strong>{description && <p>{description}</p>}{children}</div>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`select-control ${className ?? ''}`} {...props} />;
}

export function ContactSelect({ contacts, selected, required }: { contacts: Contact[]; selected?: string; required?: boolean }) {
  return <Select name="contactId" defaultValue={selected ?? ''} required={required}>
    <option value="">{required ? 'Selecione um contato' : 'Sem contato'}</option>
    {contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.name}</option>)}
  </Select>;
}

export function ChannelSelect({ selected }: { selected?: Channel }) {
  return <Select name="channel" defaultValue={selected ?? channels[0]}>
    {channels.map((channel) => <option key={channel}>{channel}</option>)}
  </Select>;
}

export function OwnerSelect({ selected }: { selected?: string }) {
  const { data } = useDemo();
  const path = '/app/team';
  const rows = data.rows[path] ?? modules[path].rows;
  const owners = new Set(rows.filter((row) => row.status === 'Ativa').map((row) => row.name));
  if (selected) owners.add(selected);
  if (!owners.size) owners.add(team[0]);
  return <Select name="owner" defaultValue={selected ?? [...owners][0]}>
    {[...owners].map((owner) => <option key={owner}>{owner}</option>)}
  </Select>;
}

export function value(form: FormData, name: string) {
  return String(form.get(name) ?? '').trim();
}

export function Modal({ title, description, onClose, children }: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} className="modal" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
      <div className="modal-body">
        <div className="modal-header">
          <div><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div>
          <Button size="icon" variant="ghost" type="button" onClick={onClose} aria-label="Fechar"><X /></Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function EditForm({ onSave, onClose, children, submit = 'Salvar' }: {
  onSave: (data: FormData) => void;
  onClose: () => void;
  children: ReactNode;
  submit?: string;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(new FormData(event.currentTarget));
  }
  return <form className="edit-form" onSubmit={handleSubmit}>{children}
    <div className="form-actions"><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit">{submit}</Button></div>
  </form>;
}

export function Metric({ icon, label, value: amount, detail }: { icon: string; label: string; value: number | string; detail?: string }) {
  return <div className="metric"><span className="metric-label"><Icon name={icon} size={17} />{label}</span><strong>{amount}</strong>{detail && <span className="muted">{detail}</span>}</div>;
}
