// Animaciones de las previews con datos ficticios.
// Cada preview corre solo mientras está visible en pantalla.

type Ctx = {
  root: HTMLElement;
  wait: (ms: number) => Promise<void>;
  alive: () => boolean;
};
type Animator = (ctx: Ctx) => Promise<void>;

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a: number, b: number) => Math.floor(a + Math.random() * (b - a + 1));
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const ars = (n: number) => '$' + n.toLocaleString('es-AR');
const $ = <T extends Element = HTMLElement>(r: ParentNode, s: string) => r.querySelector(s) as T;

function countTo(el: HTMLElement, to: number, fmt: (n: number) => string, ms = 900) {
  const from = Number(el.dataset.v || 0);
  el.dataset.v = String(to);
  const t0 = performance.now();
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / ms);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(from + (to - from) * e));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------------- Dashboard ---------------- */
const dashboard: Animator = async ({ root, wait, alive }) => {
  const sales = $(root, '[data-k="sales"]');
  const orders = $(root, '[data-k="orders"]');
  const avg = $(root, '[data-k="avg"]');
  const bars = [...root.querySelectorAll<HTMLElement>('.pd-bar')];
  const path = $<SVGPathElement>(root, '.pd-path');
  const area = $<SVGPathElement>(root, '.pd-area');
  let total = rand(1_200_000, 1_800_000);
  let count = rand(140, 190);

  const drawLine = () => {
    const pts: [number, number][] = [];
    let y = rand(45, 60);
    for (let i = 0; i <= 20; i++) {
      y = Math.max(8, Math.min(72, y + rand(-12, 10)));
      pts.push([i * 10, y]);
    }
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    path.setAttribute('d', d);
    area.setAttribute('d', d + ' L200 80 L0 80 Z');
    path.classList.remove('draw');
    void path.getBoundingClientRect();
    path.classList.add('draw');
  };

  while (alive()) {
    bars.forEach((b) => (b.style.height = rand(25, 100) + '%'));
    drawLine();
    countTo(sales, total, ars);
    countTo(orders, count, String);
    countTo(avg, Math.round(total / count), ars);
    await wait(2600);
    total += rand(20_000, 90_000);
    count += rand(1, 6);
  }
};

/* ---------------- Scanner ---------------- */
const items = [
  ['Bloques encastrables x120', 'BLQ-120'],
  ['Pelota N°5 profesional', 'PEL-005'],
  ['Set de pintura acrílica', 'ART-332'],
  ['Auto a fricción', 'AUT-778'],
  ['Rompecabezas 1000 pzs', 'RMP-1K0'],
  ['Muñeco articulado', 'MUN-219'],
  ['Juego de mesa familiar', 'JDM-044'],
  ['Masa para modelar x6', 'MAS-006'],
];
const scanner: Animator = async ({ root, wait, alive }) => {
  const list = $(root, '.ps-list');
  const count = $(root, '.ps-count');
  const prog = $(root, '.ps-prog i');
  const cam = $(root, '.ps-cam');
  const sku = $(root, '.ps-sku');
  const total = 6;
  while (alive()) {
    list.innerHTML = '';
    const order = [...items].sort(() => Math.random() - 0.5).slice(0, total);
    for (let i = 0; i < total && alive(); i++) {
      sku.textContent = 'Buscando…';
      await wait(rand(700, 1100));
      const [name, code] = order[i];
      cam.classList.add('hit');
      sku.textContent = code + '-' + rand(1000, 9999);
      const li = document.createElement('li');
      li.innerHTML = `<i class="ok">✓</i><span>${name}</span><small>x${rand(1, 12)}</small>`;
      list.prepend(li);
      if (list.children.length > 5) list.lastElementChild?.remove();
      count.textContent = `${i + 1}/${total}`;
      prog.style.width = ((i + 1) / total) * 100 + '%';
      await wait(350);
      cam.classList.remove('hit');
    }
    sku.textContent = '✓ Pedido completo';
    await wait(1800);
    prog.style.width = '0';
    count.textContent = `0/${total}`;
  }
};

/* ---------------- Orders ---------------- */
const clients = ['Jugueterías del Sur', 'Mundo Kids SRL', 'Distribuidora Norte', 'La Casa del Juego', 'Bazar Central', 'Kiosco Don Pepe', 'Librería Arcoíris'];
const states = ['Pendiente', 'Preparando', 'Enviado'];
const orders: Animator = async ({ root, wait, alive }) => {
  const body = $(root, '.po-body');
  let n = rand(10400, 10500);
  const row = (fresh: boolean) => {
    const r = document.createElement('div');
    r.className = 'po-row' + (fresh ? ' fresh' : '');
    const s = fresh ? 0 : rand(1, 2);
    r.innerHTML = `<span>#${n++}</span><span>${pick(clients)}</span><span>${ars(rand(45, 980) * 1000)}</span><span class="po-badge s${s}" data-s="${s}">${states[s]}</span>`;
    return r;
  };
  body.innerHTML = '';
  for (let i = 0; i < 5; i++) body.prepend(row(false));
  while (alive()) {
    await wait(1700);
    // avanzar algún estado
    const badges = [...body.querySelectorAll<HTMLElement>('.po-badge')].filter((b) => Number(b.dataset.s) < 2);
    if (badges.length) {
      const b = pick(badges);
      const s = Number(b.dataset.s) + 1;
      b.dataset.s = String(s);
      b.className = `po-badge s${s}`;
      b.textContent = states[s];
    }
    await wait(900);
    body.querySelectorAll('.fresh').forEach((r) => r.classList.remove('fresh'));
    body.prepend(row(true));
    while (body.children.length > 6) body.lastElementChild?.remove();
  }
};

/* ---------------- Terminal ---------------- */
const script: [string, number][] = [
  ['<span class="p">deploy@testing</span>:<span class="c">~/erp</span>$ git pull', 600],
  ['<span class="d">Updating 4f2a1c9..b81e0d3</span>', 250],
  ['<span class="d"> addons/sale_custom/models/order.py | 42 +++++---</span>', 250],
  ['<span class="p">deploy@testing</span>:<span class="c">~/erp</span>$ ./upgrade.sh sale_custom', 700],
  ['<span class="d">INFO</span> loading 312 modules...', 400],
  ['<span class="d">INFO</span> upgrading <span class="c">sale_custom</span>', 500],
  ['<span class="w">WARN</span> field x_legacy deprecated, skipping', 350],
  ['<span class="d">INFO</span> running tests: 48 tests', 800],
  ['<span class="ok">✓ 48 passed</span> <span class="d">in 6.42s</span>', 400],
  ['<span class="ok">✓ Deploy OK</span> · servicio reiniciado', 400],
  ['<span class="c">⏱ de commit a testing en 2m 48s</span>', 1800],
];
const terminal: Animator = async ({ root, wait, alive }) => {
  const out = $(root, '.pt-out');
  while (alive()) {
    out.innerHTML = '';
    for (const [line, delay] of script) {
      if (!alive()) return;
      const isCmd = line.includes('$ ');
      if (isCmd && !reduced) {
        const [prompt, cmd] = line.split('$ ');
        const el = document.createElement('div');
        el.innerHTML = prompt + '$ ';
        out.appendChild(el);
        for (const ch of cmd) {
          el.append(ch);
          await wait(rand(25, 60));
        }
      } else {
        const el = document.createElement('div');
        el.innerHTML = line;
        out.appendChild(el);
      }
      while (out.children.length > 11) out.firstElementChild?.remove();
      await wait(delay);
    }
  }
};

/* ---------------- Chat ---------------- */
const convos: [string, string][] = [
  [
    '¿Hay stock del Rompecabezas 1000 pzs?',
    'Sí, hay <b>184 unidades</b> disponibles.<div class="pc-card"><span>Depósito</span>Central · 152<span>Sucursal</span>Norte · 32<span>Precio</span>$18.900</div>',
  ],
  [
    '¿En qué estado está el pedido #10482?',
    'El pedido <b>#10482</b> está <b>en preparación</b>. Sale mañana con el reparto de la zona sur.',
  ],
  [
    '¿Cuánto vendimos ayer en la zona norte?',
    'Ayer la zona norte facturó <b>$3.482.000</b>, un 14% más que el martes anterior.',
  ],
];
const chat: Animator = async ({ root, wait, alive }) => {
  const box = $(root, '.pc-msgs');
  const add = (cls: string, html: string) => {
    const m = document.createElement('div');
    m.className = 'pc-m ' + cls;
    m.innerHTML = html;
    box.appendChild(m);
    while (box.children.length > 4) box.firstElementChild?.remove();
    return m;
  };
  let i = 0;
  box.innerHTML = '';
  while (alive()) {
    const [q, a] = convos[i++ % convos.length];
    await wait(700);
    add('u', q);
    await wait(500);
    const t = add('b', '<span class="pc-typing"><i></i><i></i><i></i></span>');
    await wait(1300);
    t.innerHTML = a;
    await wait(2600);
  }
};

/* ---------------- Kanban ---------------- */
const tasks = [
  ['Integrar API de envíos', 'API', '#60a5fa'],
  ['Reporte de comisiones', 'Reportes', '#a78bfa'],
  ['Fix redondeo en facturas', 'Bug', '#f87171'],
  ['Migrar módulo de stock', 'ERP', '#34d399'],
  ['Login con Google', 'Auth', '#fbbf24'],
  ['Exportar a Excel', 'UX', '#f472b6'],
];
const people = [['EZ', '#22d3ee'], ['MG', '#fbbf24'], ['JL', '#f472b6']];
const kanban: Animator = async ({ root, wait, alive }) => {
  const cols = ['todo', 'doing', 'done'].map((c) => ({
    list: $(root, `[data-col="${c}"] .pk-list`),
    n: $(root, `[data-col="${c}"] small`),
  }));
  const card = (t: string[]) => {
    const [who, color] = pick(people);
    const el = document.createElement('div');
    el.className = 'pk-card';
    el.innerHTML = `<span>${t[0]}</span><div class="pk-meta"><i class="pk-tag" style="background:${t[2]}22;color:${t[2]}">${t[1]}</i><b class="pk-av" style="background:${color}">${who}</b></div>`;
    return el;
  };
  const refresh = () => cols.forEach((c) => (c.n.textContent = String(c.list.children.length)));
  const reset = () => {
    cols.forEach((c) => (c.list.innerHTML = ''));
    tasks.slice(0, 4).forEach((t) => cols[0].list.appendChild(card(t)));
    tasks.slice(4).forEach((t) => cols[1].list.appendChild(card(t)));
    refresh();
  };
  reset();
  while (alive()) {
    await wait(1400);
    const from = cols[1].list.children.length && Math.random() < 0.55 ? 1 : 0;
    const src = cols[from].list.firstElementChild as HTMLElement | null;
    if (!src) {
      await wait(1500);
      reset();
      continue;
    }
    src.classList.add('moving');
    await wait(500);
    src.remove();
    src.classList.remove('moving');
    const clone = src.cloneNode(true) as HTMLElement;
    cols[from + 1].list.prepend(clone);
    while (cols[2].list.children.length > 4) cols[2].list.lastElementChild?.remove();
    refresh();
  }
};


/* ---------------- Ecosistema (ERP + canales) ---------------- */
const ecoEvents: [string, string, string][] = [
  // [nodo, texto, sentido] in = hacia el ERP, out = desde el ERP
  ['ml', 'ML · venta #{n} · Auto a fricción x1', 'in'],
  ['tn', 'TN · pedido #{n} · Rompecabezas 1000 pzs x2', 'in'],
  ['b2b', 'Mayorista · pedido #{n} · 48 unidades', 'in'],
  ['wms', 'WMS · picking #{n} listo para despachar', 'in'],
  ['ml', 'ERP → ML · stock actualizado en 3 publicaciones', 'out'],
  ['tn', 'ERP → TN · precio y stock sincronizados', 'out'],
  ['wms', 'ERP → WMS · nueva orden de preparación', 'out'],
  ['b2b', 'ERP → Mayorista · lista de precios actualizada', 'out'],
];
const ecosystem: Animator = async ({ root, wait, alive }) => {
  const svg = $<SVGSVGElement>(root, '.pe-map');
  const dots = $<SVGGElement>(root, '.pe-dots');
  const log = $(root, '.pe-log');
  const stockEl = $<SVGTextElement>(root, '.pe-stock');
  const NS = 'http://www.w3.org/2000/svg';
  let stock = rand(2400, 2600);
  let n = rand(48000, 49000);
  stockEl.textContent = `stock ${stock.toLocaleString('es-AR')}`;
  log.innerHTML = '';
  const colors: Record<string, string> = {};
  root.querySelectorAll<SVGGElement>('.pe-node').forEach((g) => (colors[g.dataset.node!] = getComputedStyle(g).getPropertyValue('--c')));

  const travel = (id: string, dir: string) =>
    new Promise<void>((resolve) => {
      const line = svg.querySelector<SVGLineElement>(`[data-link="${id}"]`)!;
      const node = svg.querySelector<SVGGElement>(`[data-node="${id}"]`)!;
      const x1 = +line.getAttribute('x2')!, y1 = +line.getAttribute('y2')!;
      const [ax, ay, bx, by] = dir === 'in' ? [x1, y1, 200, 100] : [200, 100, x1, y1];
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('class', 'pe-dot');
      dot.setAttribute('r', '3.2');
      dot.setAttribute('fill', colors[id] || '#ff7a45');
      dots.appendChild(dot);
      line.classList.add('on');
      node.classList.add('on');
      const t0 = performance.now(), dur = reduced ? 1 : 900;
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        dot.setAttribute('cx', String(ax + (bx - ax) * e));
        dot.setAttribute('cy', String(ay + (by - ay) * e));
        if (p < 1) requestAnimationFrame(step);
        else {
          dot.remove();
          line.classList.remove('on');
          node.classList.remove('on');
          resolve();
        }
      };
      requestAnimationFrame(step);
    });

  let i = 0;
  while (alive()) {
    const [id, text, dir] = ecoEvents[i++ % ecoEvents.length];
    await travel(id, dir);
    if (!alive()) return;
    if (dir === 'in' && id !== 'wms') {
      stock -= rand(1, 6);
      stockEl.textContent = `stock ${stock.toLocaleString('es-AR')}`;
    }
    const li = document.createElement('li');
    const now = new Date();
    li.innerHTML = `<small>${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}</small><b style="color:${colors[id]}">●</b>${text.replace('{n}', String(n++))}`;
    log.prepend(li);
    while (log.children.length > 3) log.lastElementChild?.remove();
    await wait(450);
  }
};

/* ---------------- TMS (rutas y camiones) ---------------- */
const tms: Animator = async ({ root, wait, alive }) => {
  const groups = [...root.querySelectorAll<SVGGElement>('[data-route]')];
  const routes = groups.map((g, k) => {
    const path = g.querySelector<SVGPathElement>('.tm-path')!;
    const stops = [...g.querySelectorAll<SVGCircleElement>('.tm-stop')];
    const len = path.getTotalLength();
    // distancia sobre la ruta de cada parada
    const at = stops.map((s) => {
      const sx = +s.getAttribute('cx')!, sy = +s.getAttribute('cy')!;
      let best = 0, bd = Infinity;
      for (let d = 0; d <= len; d += 1) {
        const p = path.getPointAtLength(d);
        const dd = (p.x - sx) ** 2 + (p.y - sy) ** 2;
        if (dd < bd) { bd = dd; best = d; }
      }
      return best;
    });
    return {
      g, path, stops, at, len,
      truck: g.querySelector<SVGGElement>('.tm-truck')!,
      row: root.querySelector<HTMLElement>(`[data-row="${g.dataset.route}"]`)!,
      d: 0,
      speed: 9 + k * 1.7 + Math.random() * 3, // px por segundo
      pause: 0,
      done: 0,
      delay: k * 1.2,
    };
  });
  const reset = (r: (typeof routes)[number]) => {
    r.d = 0; r.done = 0; r.pause = 0;
    r.stops.forEach((s) => s.classList.remove('done'));
    const p0 = r.path.getPointAtLength(0);
    r.truck.setAttribute('transform', `translate(${p0.x} ${p0.y})`);
  };
  routes.forEach(reset);
  const setRow = (r: (typeof routes)[number], st: string) => {
    r.row.querySelector('.tm-st')!.textContent = st;
    r.row.querySelector('.tm-n')!.textContent = `${r.done}/${r.stops.length}`;
  };
  const eta = (r: (typeof routes)[number]) => {
    const mins = Math.max(1, Math.round(((r.len - r.d) / r.speed) * 1.4));
    const t = new Date(Date.now() + mins * 60000);
    return `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  };

  let last = performance.now();
  while (alive()) {
    await new Promise((r) => requestAnimationFrame(r));
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000) * (reduced ? 0.3 : 1);
    last = now;
    for (const r of routes) {
      if (r.delay > 0) { r.delay -= dt; setRow(r, 'Cargando en depósito'); continue; }
      if (r.pause > 0) { r.pause -= dt; continue; }
      if (r.done >= r.stops.length) {
        // vuelve al depósito y arranca de nuevo
        r.d -= r.speed * 2.2 * dt;
        if (r.d <= 0) { reset(r); r.delay = 1.5; }
        else setRow(r, 'Volviendo al depósito');
      } else {
        r.d = Math.min(r.len, r.d + r.speed * dt);
        if (r.d >= r.at[r.done]) {
          r.stops[r.done].classList.add('done');
          r.done++;
          r.pause = 1.1;
          setRow(r, r.done >= r.stops.length ? 'Ruta completa' : `Entregando · parada ${r.done}`);
          continue;
        }
        setRow(r, `En camino · ETA ${eta(r)}`);
      }
      const p = r.path.getPointAtLength(Math.max(0, r.d));
      const q = r.path.getPointAtLength(Math.max(0, Math.min(r.len, r.d + 1)));
      const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      r.truck.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${ang})`);
    }
  }
};

const animators: Record<string, Animator> = { dashboard, scanner, orders, terminal, chat, kanban, ecosystem, tms };

export function mountPreviews() {
  document.querySelectorAll<HTMLElement>('[data-preview]').forEach((root) => {
    if (root.dataset.mounted) return;
    root.dataset.mounted = '1';
    const anim = animators[root.dataset.preview!];
    if (!anim) return;
    let run = 0; // id de la corrida actual; cambiarlo detiene la anterior

    const start = () => {
      const id = ++run;
      const alive = () => run === id;
      const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced ? ms * 2 : ms));
      anim({ root, wait, alive }).catch(() => {});
    };
    const stop = () => {
      run++;
    };

    new IntersectionObserver(
      ([e]) => (e.isIntersecting ? start() : stop()),
      { threshold: 0.15 },
    ).observe(root);
  });
}
