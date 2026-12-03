import { Bell } from '@phosphor-icons/react/dist/icons/Bell';
import { CaretDown } from '@phosphor-icons/react/dist/icons/CaretDown';
import { Gear } from '@phosphor-icons/react/dist/icons/Gear';
import { List } from '@phosphor-icons/react/dist/icons/List';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/icons/MagnifyingGlass';
import { Moon } from '@phosphor-icons/react/dist/icons/Moon';
import { SidebarSimple } from '@phosphor-icons/react/dist/icons/SidebarSimple';
import { Sun } from '@phosphor-icons/react/dist/icons/Sun';
import { X } from '@phosphor-icons/react/dist/icons/X';
import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useParams } from 'react-router';
import { matches, team } from './data';
import { AttentionPage, InboxPage } from './inbox';
import { modules, preferences } from './modules-data';
import { destinations, groups, hubs } from './navigation';
import { DemoProvider, useDemo } from './store';
import { Badge } from './upstream/ui/badge';
import { Button } from './upstream/ui/button';
import { Avatar, Empty, Icon, Modal, SearchInput } from './ui';
import './upstream/globals.css';
import './demo.css';

const crmPages = () => import('./crm');
const operationsPages = () => import('./operations');
const modulePages = () => import('./modules');
const BoardPage = lazy(() => crmPages().then((pages) => ({ default: pages.BoardPage })));
const ContactPage = lazy(() => crmPages().then((pages) => ({ default: pages.ContactPage })));
const ContactsPage = lazy(() => crmPages().then((pages) => ({ default: pages.ContactsPage })));
const PipelinesPage = lazy(() => crmPages().then((pages) => ({ default: pages.PipelinesPage })));
const PipelineStagesPage = lazy(() => crmPages().then((pages) => ({ default: pages.PipelineStagesPage })));
const AgendaPage = lazy(() => operationsPages().then((pages) => ({ default: pages.AgendaPage })));
const AgentPage = lazy(() => operationsPages().then((pages) => ({ default: pages.AgentPage })));
const AgentsPage = lazy(() => operationsPages().then((pages) => ({ default: pages.AgentsPage })));
const MetricsPage = lazy(() => operationsPages().then((pages) => ({ default: pages.MetricsPage })));
const TasksPage = lazy(() => operationsPages().then((pages) => ({ default: pages.TasksPage })));
const AppearancePage = lazy(() => modulePages().then((pages) => ({ default: pages.AppearancePage })));
const HelpPage = lazy(() => modulePages().then((pages) => ({ default: pages.HelpPage })));
const HubPage = lazy(() => modulePages().then((pages) => ({ default: pages.HubPage })));
const ModulePage = lazy(() => modulePages().then((pages) => ({ default: pages.ModulePage })));
const PreferencesPage = lazy(() => modulePages().then((pages) => ({ default: pages.PreferencesPage })));

function Shell() {
  const { data, setData, reset } = useDemo();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState(false);
  const [restarting, setRestarting] = useState(false);
  const [topMenu, setTopMenu] = useState<'notifications' | 'profile' | null>(null);
  const profile = data.settings['/app/settings/profile']?.['Nome de exibição'] || team[0];
  const organization = data.settings['/app/settings/marca']?.['Nome na barra superior']
    || data.settings['/app/settings/tenant']?.['Nome da organização'] || 'Estúdio Horizonte';
  const queueCount = data.conversations.filter((item) => item.queue === 'Fila').length;
  const tasks = data.tasks.filter((item) => item.owner === team[0] && item.status !== 'Concluída').length;
  const cases = (data.rows['/app/ai/cases'] ?? modules['/app/ai/cases'].rows).filter((item) => item.status !== 'Resolvido').length;
  const options = data.settings['/app/settings/recursos'] ?? {};
  const counters = {
    fila: options['Mostrar métrica da fila no menu'] === '' ? 0 : queueCount,
    tarefas: options['Mostrar métrica de tarefas no menu'] === '' ? 0 : tasks,
    casos: cases,
  };
  const showNotifications = data.settings['/app/settings/notifications']?.['Avisar sobre novas conversas'] !== '';

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearch((open) => !open);
      }
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setTopMenu(null);
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!topMenu) return;
    function closeMenus(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest('.top-menu')) setTopMenu(null);
    }
    document.addEventListener('pointerdown', closeMenus);
    return () => document.removeEventListener('pointerdown', closeMenus);
  }, [topMenu]);

  function toggleTheme() {
    setData((previous) => ({ ...previous, theme: previous.theme === 'light' ? 'dark' : 'light' }));
  }

  function closeNav() {
    setMobileOpen(false);
  }

  return <div className={`shell ${collapsed ? 'shell-collapsed' : ''}`}>
    <a href="#main-content" className="skip-link">Ir para o conteúdo</a>
    {mobileOpen && <button className="mobile-scrim" type="button" tabIndex={-1} onClick={closeNav} aria-label="Fechar menu" />}
    <aside className={`sidebar ${mobileOpen ? 'mobile-sidebar-open' : ''}`} aria-label="Menu lateral">
      <div className="brand-bar">
        <Link to="/app/inbox" aria-label="DeskcommCRM" onClick={closeNav}>
          <img className="brand-full" alt="DeskcommCRM" src={data.theme === 'dark' ? '/deskcomm-logo-dark.svg' : '/deskcomm-logo.svg'} width="130" height="34" />
          <img className="brand-symbol" alt="" src="/deskcomm-icon.svg" width="31" height="31" />
        </Link>
        <Button variant="ghost" size="icon" className="collapse-control" onClick={() => setCollapsed((current) => !current)} aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'} title={collapsed ? 'Expandir menu' : 'Recolher menu'}><SidebarSimple /></Button>
        <Button variant="ghost" size="icon" className="mobile-menu-close" onClick={closeNav} aria-label="Fechar navegação"><X /></Button>
      </div>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        {groups.filter((group) => group.id !== 'organizacao').map((group) => (
          <section key={group.id} className="nav-section" aria-label={group.label}>
            <h2>{group.label}</h2>
            {destinations.filter((item) => item.group === group.id && (item.sidebar || (group.id === 'canais' && !group.hub))).map((item) => (
              <NavLink key={item.href} to={item.href} className="nav-item" onClick={closeNav} title={item.label}>
                <Icon name={item.icon} /><span>{item.label}</span>
                {item.contador && counters[item.contador] > 0 && <small>{counters[item.contador]}</small>}
              </NavLink>
            ))}
            {group.hub && <NavLink to={group.hub.href} className="nav-item nav-hub" onClick={closeNav} title={group.hub.label} end>
              <Icon name="ArrowRight" size={16} /><span>{group.hub.label}</span>
            </NavLink>}
          </section>
        ))}
      </nav>
      <div className="sidebar-footer">
        <NavLink className="nav-item" to="/app/settings" onClick={closeNav} title="Configurações"><Gear size={18} /><span>Configurações</span></NavLink>
        <NavLink className="nav-item" to="/app/ajuda" onClick={closeNav} title="Ajuda"><Icon name="Headset" /><span>Ajuda</span></NavLink>
        <small className="sidebar-credit">DistribuidorDeSoftwares</small>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="workspace-identity">
          <Button variant="ghost" size="icon" className="mobile-menu" aria-label="Abrir menu" onClick={() => setMobileOpen(true)}><List /></Button>
          <span className="workspace-icon"><Icon name="Buildings" size={16} /></span>
          <span className="workspace-name">{organization}</span>
          <Badge title="Todos os dados são fictícios" variant="neutral" className="demo-badge">DEMO</Badge>
        </div>
        <button className="top-search" type="button" onClick={() => setSearch(true)} aria-label="Buscar no CRM">
          <MagnifyingGlass size={17} /><span>Buscar no CRM…</span><kbd>Ctrl K</kbd>
        </button>
        <div className="top-actions">
          <Button variant="ghost" size="icon" className="theme-top" aria-label={data.theme === 'light' ? 'Usar tema escuro' : 'Usar tema claro'} onClick={toggleTheme}>
            {data.theme === 'light' ? <Moon /> : <Sun />}
          </Button>
          <div className="top-menu">
            <button type="button" className="top-menu-trigger" aria-label="Notificações" aria-expanded={topMenu === 'notifications'}
              onClick={() => setTopMenu((current) => current === 'notifications' ? null : 'notifications')}>
              <Bell size={20} />{showNotifications && queueCount > 0 && <span className="notification-dot" />}
            </button>
            {topMenu === 'notifications' && <div className="menu-card"><strong>Notificações</strong>
              {showNotifications && queueCount > 0
                ? <Link to="/app/painel" className="menu-action" onClick={() => setTopMenu(null)}>{queueCount} {queueCount === 1 ? 'conversa na fila' : 'conversas na fila'}</Link>
                : <p className="muted">Nenhuma notificação de conversa.</p>}
              <Link className="menu-action" to="/app/settings/notifications" onClick={() => setTopMenu(null)}>Preferências de notificações</Link>
            </div>}
          </div>
          <div className="top-menu">
            <button type="button" className="top-menu-trigger profile-trigger" aria-label="Menu do perfil" aria-expanded={topMenu === 'profile'}
              onClick={() => setTopMenu((current) => current === 'profile' ? null : 'profile')}>
              <Avatar name={profile} size="small" /><span>{profile}</span><CaretDown size={13} />
            </button>
            {topMenu === 'profile' && <div className="menu-card">
              <strong>{profile}</strong>
              <Link className="menu-action" to="/app/settings/profile" onClick={() => setTopMenu(null)}>Meu perfil</Link>
              <Link className="menu-action" to="/app/settings/aparencia" onClick={() => setTopMenu(null)}>Aparência</Link>
              <button type="button" className="menu-action" onClick={() => { setTopMenu(null); setRestarting(true); }}>Restaurar dados da demo</button>
            </div>}
          </div>
        </div>
      </header>
      <main id="main-content" className={`main-content ${pathname.startsWith('/app/inbox') ? 'main-inbox' : ''}`} tabIndex={-1} key={pathname}>
        <Suspense fallback={<div className="page muted" role="status">Carregando…</div>}><Outlet /></Suspense>
      </main>
    </div>
    {search && <SearchDialog onClose={() => setSearch(false)} />}
    {restarting && <Modal title="Restaurar dados da demo?" description="O conteúdo de exemplo será reposto neste navegador." onClose={() => setRestarting(false)}>
      <div className="form-actions"><Button variant="outline" onClick={() => setRestarting(false)}>Cancelar</Button><Button onClick={() => { reset(); setRestarting(false); }}>Restaurar</Button></div>
    </Modal>}
  </div>;
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const { data } = useDemo();
  const [filter, setFilter] = useState('');
  const pages = [
    ...Object.entries(hubs).map(([href, hub]) => ({ href, label: hub.title, icon: hub.icon, description: hub.description })),
    ...destinations,
  ].filter((item) => matches(filter, item.label, item.description)).slice(0, 11);
  const people = filter.trim() ? data.contacts.filter((item) => matches(filter, item.name, item.company, item.email)).slice(0, 5) : [];
  return <Modal title="Buscar no CRM" onClose={onClose}>
    <SearchInput label="Buscar áreas ou contatos" placeholder="Nome de uma área ou de um contato…" value={filter} onChange={setFilter} />
    <div className="search-results">
      {people.map((person) => <Link key={person.id} className="search-result" to={`/app/contacts/${person.id}`} onClick={onClose}><Avatar name={person.name} size="small" /><span><strong>{person.name}</strong><small>{person.company || 'Contato'}</small></span></Link>)}
      {pages.map((item) => <Link key={item.href} className="search-result" to={item.href} onClick={onClose}><Icon name={item.icon} /><span><strong>{item.label}</strong><small>{item.description}</small></span></Link>)}
      {!people.length && !pages.length && <Empty title="Nenhum resultado encontrado" />}
    </div>
  </Modal>;
}

function NotFound() {
  return <div className="page"><Empty title="Página indisponível na demo"><Link className="text-link" to="/app/inbox">Voltar ao Inbox</Link></Empty></div>;
}

function InboxLink() {
  const { id } = useParams();
  return <Navigate to={id ? `/app/inbox?id=${encodeURIComponent(id)}` : '/app/inbox'} replace />;
}

const hubPaths = Object.keys(hubs) as (keyof typeof hubs)[];

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <DemoProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/app/inbox" replace />} />
        <Route path="/app" element={<Shell />}>
          <Route index element={<Navigate to="/app/inbox" replace />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="inbox/:id" element={<InboxLink />} />
          <Route path="radar" element={<AttentionPage radar />} />
          <Route path="painel" element={<AttentionPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="contacts/:id" element={<ContactPage />} />
          <Route path="kanban" element={<PipelinesPage />} />
          <Route path="pipelines/:id" element={<BoardPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="agenda" element={<AgendaPage />} />
          <Route path="ai/agents" element={<AgentsPage />} />
          <Route path="ai/agents/:id" element={<AgentPage />} />
          <Route path="metrics" element={<MetricsPage />} />
          <Route path="vendas" element={<MetricsPage sales />} />
          <Route path="settings/aparencia" element={<AppearancePage />} />
          <Route path="settings/tenant/pipelines" element={<PipelineStagesPage />} />
          <Route path="ajuda" element={<HelpPage />} />
          {hubPaths.map((path) => <Route key={path} path={path.slice(5)} element={<HubPage path={path} />} />)}
          {Object.keys(modules).map((path) => <Route key={path} path={path.slice(5)} element={<ModulePage path={path} />} />)}
          {Object.keys(preferences).map((path) => <Route key={path} path={path.slice(5)} element={<PreferencesPage path={path} />} />)}
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="*" element={<Navigate to="/app/inbox" replace />} />
      </Routes>
    </DemoProvider>
  </BrowserRouter>,
);
