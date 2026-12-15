// Proyectos del portfolio. Cada uno elige un tipo de preview animada (con datos ficticios).
// Todos los proyectos de abajo son PLACEHOLDERS hasta tener la lista real.

export type PreviewKind = 'dashboard' | 'kanban' | 'chat' | 'terminal' | 'scanner' | 'orders';

export interface Project {
  slug: string;
  title: string;
  summary: string; // mini descripción (1–2 líneas)
  scope: 'sebigus' | 'personal';
  tags: string[];
  preview: PreviewKind;
  accent?: string; // color del glow de la card
  url?: string; // demo o sitio
  repo?: string; // repo público, si hay
  year?: string;
}

export const projects: Project[] = [
  {
    slug: 'dashboard-ventas',
    title: 'Dashboard comercial',
    summary: 'KPIs de ventas en tiempo real por canal, cliente y producto, conectados directo al ERP.',
    scope: 'sebigus',
    tags: ['Odoo', 'PostgreSQL', 'Charts'],
    preview: 'dashboard',
    accent: '#7c5cff',
  },
  {
    slug: 'picking-deposito',
    title: 'App de picking',
    summary: 'Escaneo de productos en depósito con validación de pedidos y control de stock al instante.',
    scope: 'sebigus',
    tags: ['Mobile', 'Barcode', 'Odoo'],
    preview: 'scanner',
    accent: '#22d3ee',
  },
  {
    slug: 'pedidos-b2b',
    title: 'Portal de pedidos B2B',
    summary: 'Clientes mayoristas cargan pedidos, siguen el estado y descargan facturas sin llamar a nadie.',
    scope: 'sebigus',
    tags: ['Web', 'API', 'Odoo'],
    preview: 'orders',
    accent: '#f472b6',
  },
  {
    slug: 'deploy-bot',
    title: 'Deploy automatizado',
    summary: 'Automatización de deploys que acorta los tiempos de entrega: cada cambio llega al servidor actualizado y testeado, sin pasos manuales.',
    scope: 'personal',
    tags: ['Bash', 'CI/CD', 'Linux'],
    preview: 'terminal',
    accent: '#34d399',
  },
  {
    slug: 'asistente-ia',
    title: 'Asistente con IA',
    summary: 'Chat que responde consultas de stock, precios y estado de pedidos usando datos del ERP.',
    scope: 'personal',
    tags: ['LLM', 'Python', 'API'],
    preview: 'chat',
    accent: '#fbbf24',
  },
  {
    slug: 'tablero-tareas',
    title: 'Tablero de proyectos',
    summary: 'Kanban liviano para seguir tareas del equipo con estados, responsables y prioridades.',
    scope: 'personal',
    tags: ['TypeScript', 'UI'],
    preview: 'kanban',
    accent: '#60a5fa',
  },
];
