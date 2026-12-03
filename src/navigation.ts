import { modules, preferences } from './modules-data';
import { NAV_CATALOG, NAV_GROUPS } from './upstream/navigation';
import type { NavGroupId, NavMetadata } from './upstream/navigation';

const corePaths = [
  '/app/inbox', '/app/radar', '/app/agenda', '/app/kanban', '/app/contacts',
  '/app/tasks', '/app/ai/agents', '/app/metrics', '/app/painel', '/app/vendas',
  '/app/settings/aparencia', '/app/settings/tenant/pipelines', '/app/ajuda',
];
const exposed = new Set([...corePaths, ...Object.keys(modules), ...Object.keys(preferences)]);

const extraDestinations: NavMetadata[] = [
  { href: '/app/settings/canal-oficial', label: 'Canal oficial', icon: 'ChatCircle', group: 'organizacao', section: 'Atendimento', description: 'Veja o estado da conexão demonstrativa com o canal oficial.' },
  { href: '/app/settings/tenant/whatsapp', label: 'WhatsApp', icon: 'ChatCircle', group: 'organizacao', section: 'Atendimento', description: 'Ajuste as preferências do atendimento de exemplo por WhatsApp.' },
  { href: '/app/settings/templates', label: 'Templates da Meta', icon: 'FileText', group: 'organizacao', section: 'Atendimento', description: 'Edite modelos e simule a submissão de um template.' },
  { href: '/app/settings/atualizacao', label: 'Atualização', icon: 'Gear', group: 'organizacao', section: 'Sistema', description: 'Veja a versão demonstrativa e simule uma atualização.' },
];

export const destinations: NavMetadata[] = [...NAV_CATALOG.filter((item) => exposed.has(item.href)), ...extraDestinations];
export const groups = NAV_GROUPS;

export const hubs = {
  '/app/crm': { group: 'crm', title: 'CRM', icon: 'Kanban', description: 'Organize contatos, negócios e ações comerciais.' },
  '/app/ai': { group: 'ia', title: 'Agente de IA', icon: 'Robot', description: 'Configure agentes e acompanhe o atendimento automatizado.' },
  '/app/analise': { group: 'analise', title: 'Análise', icon: 'ChartBar', description: 'Acompanhe o desempenho do atendimento e da operação comercial.' },
  '/app/settings': { group: 'organizacao', title: 'Configurações', icon: 'Gear', description: 'Ajuste sua organização e as preferências da equipe.' },
} satisfies Record<string, { group: NavGroupId; title: string; icon: string; description: string }>;

export function destination(path: string) {
  const item = destinations.find((entry) => entry.href === path);
  if (!item) throw new Error(`Rota sem entrada no catálogo: ${path}`);
  return item;
}
