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

/* ---------------- Scanner (app del depósito, picking en mazo) ---------------- */
const items: [string, string, string][] = [
  ['Bloques encastrables x120', '50309', '🧱'],
  ['Pelota N°5 profesional', '50620', '⚽'],
  ['Set de pintura acrílica', '50791', '🎨'],
  ['Auto a fricción', '51131', '🚗'],
  ['Rompecabezas 1000 pzs', '52116', '🧩'],
  ['Muñeco articulado', '52564', '🤖'],
  ['Juego de mesa familiar', '53056', '🎲'],
  ['Peluche oso 40 cm', '53276', '🧸'],
  ['Pista de autos', '54360', '🏁'],
  ['Masa para modelar x6', '55301', '🟣'],
];
const scanner: Animator = async ({ root, wait, alive }) => {
  const deck = $(root, '.pw-deck');
  const nEl = $(root, '.pw-n');
  const bar = $(root, '.pw-bar span');
  const aisle = $(root, '.pw-aisle');
  const units = $(root, '.pw-units');
  const log = $(root, '.pw-log');
  const scanBtn = $(root, '.pw-scan');
  const total = 8;
  const mk = (it: [string, string, string], loc: string, qty: number) => {
    const c = document.createElement('div');
    c.className = 'pw-card';
    c.innerHTML = `<div class="pw-top"><div class="pw-id"><span class="pw-code">${it[1]}</span><span class="pw-chip">📍 ${loc}</span></div><div class="pw-photo">${it[2]}<i class="pw-check">✓</i></div></div><div class="pw-name">${it[0]}</div><div class="pw-qty"><small>Tomar</small><b><span class="pw-got">0</span> / ${qty}</b></div>`;
    return c;
  };
  while (alive()) {
    deck.innerHTML = '';
    log.innerHTML = '';
    let count = 0;
    const list = [...items].sort(() => Math.random() - 0.5).slice(0, total);
    const locs = list.map((_, i) => `P${String(3 + i).padStart(2, '0')}-${rand(1, 40).toString().padStart(2, '0')}-${pick(['A', 'B', 'C', 'D'])}`);
    const qtys = list.map(() => rand(1, 4));
    let front = mk(list[0], locs[0], qtys[0]);
    front.classList.add('front');
    let back = mk(list[1], locs[1], qtys[1]);
    back.classList.add('back');
    deck.append(back, front);
    for (let i = 0; i < total && alive(); i++) {
      nEl.textContent = String(i + 1);
      aisle.textContent = locs[i].slice(0, 3);
      scanBtn.textContent = 'Escaneá el artículo';
      await wait(rand(700, 1000));
      const got = front.querySelector('.pw-got')!;
      for (let q = 1; q <= qtys[i] && alive(); q++) {
        got.textContent = String(q);
        count++;
        units.textContent = String(count);
        await wait(280);
      }
      front.classList.add('ok');
      scanBtn.textContent = '✓ Listo';
      const li = document.createElement('li');
      li.innerHTML = `<b>✓</b>${list[i][1]} · ${locs[i]} · ×${qtys[i]}`;
      log.prepend(li);
      while (log.children.length > 7) log.lastElementChild?.remove();
      bar.style.width = ((i + 1) / total) * 100 + '%';
      await wait(550);
      front.classList.add('gone');
      if (back) {
        back.classList.remove('back');
        back.classList.add('front');
      }
      const old = front;
      setTimeout(() => old.remove(), 500);
      front = back;
      if (i + 2 < total) {
        back = mk(list[i + 2], locs[i + 2], qtys[i + 2]);
        back.classList.add('back');
        deck.prepend(back);
      } else back = null as unknown as HTMLDivElement;
      await wait(450);
    }
    scanBtn.textContent = '✓ Tarea completa · a control';
    await wait(2200);
    bar.style.width = '0';
    units.textContent = '0';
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
const ecoProducts = ['Auto a fricción', 'Rompecabezas 1000 pzs', 'Muñeco articulado', 'Pista de autos', 'Set de pintura', 'Peluche oso 40 cm', 'Bloques x120', 'Juego de mesa familiar', 'Masa para modelar x6', 'Pelota N°5'];
const ecoBuyers = ['Jugueterías del Sur', 'Mundo Kids SRL', 'Bazar Central', 'La Casa del Juego'];
const ecosystem: Animator = async ({ root, wait, alive }) => {
  const NS = 'http://www.w3.org/2000/svg';
  const nodes = [...root.querySelectorAll<SVGGElement>('.pe-node')];
  const beams = $<SVGGElement>(root, '.pe-beams');
  const pulse = $<SVGCircleElement>(root, '.pe-pulse');
  const coreS = $<SVGTextElement>(root, '.pe-core-s');
  const feed = $(root, '.pe-feed');
  const totalEl = $(root, '.pe-total');
  const syncEl = $(root, '.pe-sync');
  const color = (g: Element) => getComputedStyle(g).getPropertyValue('--c').trim();
  const pos = new Map<string, [number, number]>();
  let angle = 0, pAngle = 0, last = performance.now();
  let running = true;

  // órbita: los nodos giran despacio alrededor del ERP (una vuelta por minuto)
  const spin = () => {
    if (!running) return;
    const now = performance.now();
    const dt = (now - last) / 1000;
    last = now;
    angle += (reduced ? 0 : 6) * dt; // grados por segundo
    pAngle += (reduced ? 0 : 51) * dt;
    nodes.forEach((g, i) => {
      const a = ((angle + i * 72 - 90) * Math.PI) / 180;
      const x = 130 + 100 * Math.cos(a), y = 130 + 100 * Math.sin(a);
      pos.set(g.dataset.node!, [x, y]);
      g.setAttribute('transform', `translate(${x} ${y})`);
    });
    const pa = ((pAngle - 90) * Math.PI) / 180;
    pulse.setAttribute('cx', String(130 + 100 * Math.cos(pa)));
    pulse.setAttribute('cy', String(130 + 100 * Math.sin(pa)));
    requestAnimationFrame(spin);
  };
  requestAnimationFrame(spin);

  const fly = (id: string, toCore: boolean) =>
    new Promise<void>((resolve) => {
      const g = nodes.find((n) => n.dataset.node === id)!;
      const c = color(g);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('class', 'pe-beam');
      line.setAttribute('stroke', c);
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('r', '4');
      dot.setAttribute('fill', c);
      beams.append(line, dot);
      g.classList.add('on');
      const t0 = performance.now(), dur = reduced ? 1 : 800;
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const [nx, ny] = pos.get(id) || [130, 30];
        const [ax, ay, bx, by] = toCore ? [nx, ny, 130, 130] : [130, 130, nx, ny];
        line.setAttribute('x1', String(nx)); line.setAttribute('y1', String(ny));
        line.setAttribute('x2', '130'); line.setAttribute('y2', '130');
        dot.setAttribute('cx', String(ax + (bx - ax) * e));
        dot.setAttribute('cy', String(ay + (by - ay) * e));
        if (p < 1 && alive()) requestAnimationFrame(step);
        else { line.remove(); dot.remove(); g.classList.remove('on'); resolve(); }
      };
      requestAnimationFrame(step);
    });

  let total = 0, sales = 0, synced = rand(7600, 7700);
  feed.innerHTML = '';
  totalEl.textContent = '$0';
  syncEl.textContent = synced.toLocaleString('es-AR');
  try {
    while (alive()) {
      // entra una venta por algún canal
      const ch = pick(['ml', 'ml', 'ml', 'tn', 'tn', 'b2b']);
      const g = nodes.find((n) => n.dataset.node === ch)!;
      await fly(ch, true);
      if (!alive()) break;
      const isB2B = ch === 'b2b';
      const qty = isB2B ? rand(12, 96) : rand(1, 3);
      const amount = (isB2B ? rand(180, 900) * 1000 : rand(12, 85) * 1000 * qty);
      total += amount; sales++;
      countTo(totalEl, total, ars, 700);
      coreS.textContent = `${sales} ventas`;
      const li = document.createElement('li');
      li.className = 'new';
      li.style.setProperty('--c', color(g));
      const now = new Date();
      const hh = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const who = isB2B ? pick(ecoBuyers) : ch === 'ml' ? 'Mercado Libre' : 'Tienda Nube';
      li.innerHTML = `<i class="pe-ch">${ch.toUpperCase()}</i><div><span>${pick(ecoProducts)} ×${qty}</span><small>${who} · ${hh}</small></div><span class="pe-amt">${ars(amount)}</span>`;
      feed.querySelectorAll('.new').forEach((x) => x.classList.remove('new'));
      feed.prepend(li);
      while (feed.children.length > 6) feed.lastElementChild?.remove();
      await wait(250);
      // el ERP descuenta stock y lo empuja a los demás canales y al depósito
      const others = ['ml', 'tn', 'b2b', 'wms'].filter((x) => x !== ch);
      await Promise.all(others.map((o) => fly(o, false)));
      synced += others.length;
      syncEl.textContent = synced.toLocaleString('es-AR');
      if (sales % 4 === 0 && alive()) await fly('arca', false); // factura electrónica
      await wait(rand(500, 1100));
    }
  } finally {
    running = false;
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
