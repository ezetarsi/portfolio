// Proyectos del portfolio. Cada uno elige un tipo de preview animada (con datos ficticios).
// Todos los proyectos de abajo son PLACEHOLDERS hasta tener la lista real.

export type PreviewKind = 'dashboard' | 'kanban' | 'chat' | 'terminal' | 'scanner' | 'orders' | 'ecosystem' | 'tms';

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
  featured?: boolean; // ocupa el ancho completo de la grilla
}

export const projects: Project[] = [
  {
    slug: 'ecosistema-erp',
    title: 'ERP conectado a todos los canales',
    summary:
      'ERP a medida para un cliente que vende por mayor y por menor, conectado a Mercado Libre, Tienda Nube, el depósito (WMS con app Android) y un catálogo mayorista. Un producto, un stock. Cada venta, en cualquier canal, se refleja en todos los demás.',
    scope: 'personal',
    tags: ['ERP', 'Mercado Libre', 'Tienda Nube', 'WMS', 'Android', 'B2B'],
    preview: 'ecosystem',
    featured: true,
    year: '2026',
  },
  {
    slug: 'tms',
    title: 'TMS · rutas y repartos',
    summary:
      'Planifica los repartos del día y sigue cada camión en el mapa en tiempo real, con las entregas que lleva hechas y las que le faltan.',
    scope: 'sebigus',
    tags: ['TMS', 'Logística', 'Mapas', 'Tiempo real'],
    preview: 'tms',
    featured: true,
  },
  {
    slug: 'dashboard-ventas',
    title: 'Dashboard comercial',
    summary: 'Ventas por canal, cliente y producto, leídas directo de Odoo y actualizadas en el momento.',
    scope: 'sebigus',
    tags: ['Odoo', 'PostgreSQL', 'Charts'],
    preview: 'dashboard',
    accent: '#7c5cff',
  },
  {
    slug: 'picking-deposito',
    title: 'App Android del depósito',
    summary: 'Los preparadores arman los pedidos desde el celular, artículo por artículo y ubicación por ubicación, escaneando cada producto. Si algo no coincide, avisa antes de despachar.',
    scope: 'sebigus',
    tags: ['Android', 'WMS', 'Escaneo', 'Odoo'],
    preview: 'scanner',
    accent: '#22d3ee',
  },
  {
    slug: 'pedidos-b2b',
    title: 'Portal de pedidos B2B',
    summary: 'Los clientes mayoristas cargan sus pedidos, ven en qué estado está cada uno y bajan sus facturas.',
    scope: 'sebigus',
    tags: ['Web', 'API', 'Odoo'],
    preview: 'orders',
    accent: '#f472b6',
  },
  {
    slug: 'deploy-bot',
    title: 'Deploys automáticos',
    summary: 'Automaticé el ciclo de deploy (pull, actualización de módulos y tests) y eso me baja mucho los tiempos de entrega de cada proyecto.',
    scope: 'personal',
    tags: ['Bash', 'CI/CD', 'Linux'],
    preview: 'terminal',
    accent: '#34d399',
  },
  {
    slug: 'asistente-ia',
    title: 'Asistente con IA',
    summary: 'Un chat que contesta stock, precios y estado de pedidos consultando el ERP.',
    scope: 'personal',
    tags: ['LLM', 'Python', 'API'],
    preview: 'chat',
    accent: '#fbbf24',
  },
  {
    slug: 'tablero-tareas',
    title: 'Tablero de proyectos',
    summary: 'Tablero simple para organizar las tareas del equipo.',
    scope: 'personal',
    tags: ['TypeScript', 'UI'],
    preview: 'kanban',
    accent: '#60a5fa',
  },
];
