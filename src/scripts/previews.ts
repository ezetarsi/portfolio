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


/* ---------------- Ecosistema (réplica del "ecosistema en vivo" del ERP) ---------------- */
const ecoProducts = ['Auto a fricción', 'Rompecabezas 1000 pzs', 'Muñeco articulado', 'Pista de autos', 'Set de pintura', 'Peluche oso 40 cm', 'Bloques x120', 'Juego de mesa familiar', 'Masa para modelar x6', 'Pelota N°5'];
const ecoBuyers = ['Jugueterías del Sur', 'Mundo Kids SRL', 'Bazar Central', 'La Casa del Juego'];
const ecosystem: Animator = async ({ root, wait, alive }) => {
  const NS = 'http://www.w3.org/2000/svg';
  const fx = $<SVGGElement>(root, '.ev-fx');
  const feed = $(root, '.ev-feed');
    const countEl = $<SVGTextElement>(root, '.ev-count');
  const node = (id: string) => root.querySelector<SVGGElement>(`[data-node="${id}"]`)!;
  const color = (id: string) => getComputedStyle(node(id)).getPropertyValue('--c').trim();
  let events = 0, sales = 0, total = 0;
  const totEl = $(root, '.ev-tot');
  const nvEl = $(root, '.ev-nv');
  feed.innerHTML = '';

  // cometa desde el canal al ERP (o del ERP al canal), con estela
  const comet = (id: string, toCore = true, dur = 1150) =>
    new Promise<void>((resolve) => {
      const g = node(id);
      const nx = +g.dataset.x!, ny = +g.dataset.y!;
      const c = color(id);
      const [ax, ay, bx, by] = toCore ? [nx, ny, 170, 125] : [170, 125, nx, ny];
      // curva suave: punto de control desplazado del medio
      const mx = (ax + bx) / 2 + (by - ay) * 0.25, my = (ay + by) / 2 - (bx - ax) * 0.25;
      const tail = [...Array(6)].map((_, k) => {
        const d = document.createElementNS(NS, 'circle');
        d.setAttribute('r', String(3.6 - k * 0.5));
        d.setAttribute('fill', c);
        d.setAttribute('opacity', String(1 - k * 0.16));
        fx.appendChild(d);
        return d;
      });
      g.classList.add('on');
      const t0 = performance.now();
      const at = (t: number) => {
        const u = 1 - t;
        return [u * u * ax + 2 * u * t * mx + t * t * bx, u * u * ay + 2 * u * t * my + t * t * by];
      };
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / (reduced ? 1 : dur));
        const e = 1 - Math.pow(1 - p, 2);
        tail.forEach((d, k) => {
          const [x, y] = at(Math.max(0, e - k * 0.035));
          d.setAttribute('cx', String(x));
          d.setAttribute('cy', String(y));
        });
        if (p < 1 && alive()) requestAnimationFrame(step);
        else {
          tail.forEach((d) => d.remove());
          g.classList.remove('on');
          if (toCore) {
            const r = document.createElementNS(NS, 'circle');
            r.setAttribute('class', 'ev-ripple');
            r.setAttribute('cx', '170'); r.setAttribute('cy', '125'); r.setAttribute('r', '44');
            r.setAttribute('stroke', c);
            fx.appendChild(r);
            setTimeout(() => r.remove(), 950);
          }
          resolve();
        }
      };
      requestAnimationFrame(step);
    });

  const hhmm = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const push = (id: string, title: string, sub: string, amount?: number) => {
    events++;
    countEl.textContent = `${events} eventos`;
    const rate = node(id).querySelector('.ev-rate')!;
    rate.textContent = String(Number(rate.textContent) + rand(1, 3));
    const li = document.createElement('li');
    li.style.setProperty('--c', color(id));
    if (amount) {
      sales++; total += amount;
      li.className = 'sale fresh';
      li.innerHTML = `<i></i><div><span><b class="ev-badge">NUEVA VENTA</b>${title}</span><small>${sub} · ${hhmm()}</small></div><em>+${ars(amount)}</em>`;
      countTo(totEl, total, ars, 700);
      nvEl.textContent = `${sales} ventas`;
      feed.querySelectorAll('.fresh').forEach((x) => x.classList.remove('fresh'));
    } else {
      li.className = 'other';
      li.innerHTML = `<i></i><div><span>${title}</span><small>${sub} · ${hhmm()}</small></div><em></em>`;
    }
    feed.prepend(li);
    while (feed.children.length > 7) feed.lastElementChild?.remove();
    const bub = node(id).querySelector<SVGGElement>('.ev-bubble')!;
    const txt = amount ? `${title} · ${ars(amount)}` : title;
    bub.querySelector('text')!.textContent = txt.length > 30 ? txt.slice(0, 29) + '…' : txt;
    bub.classList.add('show');
    clearTimeout((bub as any)._t);
    (bub as any)._t = setTimeout(() => bub.classList.remove('show'), 4600);
  };

  root.querySelectorAll('.ev-rate').forEach((r) => (r.textContent = String(rand(3, 40))));
  // arranca con algo de historia para que no se vea vacío
  push('ml', 'Auto a fricción ×1', 'Mercado Libre', 38000);
  push('dep', 'Picking #48211 despachado', 'Depósito');

  while (alive()) {
    await wait(rand(1600, 2600)); // en la app real es cada 6 a 12 s; acá más seguido
    if (!alive()) break;
    const kind = pick(['ml', 'ml', 'ml', 'tn', 'tn', 'may', 'dep', 'arca']);
    if (kind === 'ml' || kind === 'tn') {
      const q = rand(1, 3);
      await comet(kind);
      push(kind, `${pick(ecoProducts)} ×${q}`, kind === 'ml' ? 'Mercado Libre' : 'Tienda Nube', rand(12, 85) * 1000 * q);
      await wait(300);
      await Promise.all(['ml', 'tn', 'may'].filter((x) => x !== kind).map((x) => comet(x, false, 900)));
    } else if (kind === 'may') {
      await comet('may');
      push('may', `Pedido de ${pick(ecoBuyers)}`, 'Mayorista', rand(180, 900) * 1000);
    } else if (kind === 'dep') {
      await comet('dep');
      push('dep', `Picking #${rand(48200, 48900)} listo para despachar`, 'Depósito');
    } else {
      await comet('arca', false);
      push('arca', `Factura A 0003-${String(rand(1200, 1900)).padStart(8, '0')} con CAE`, 'ARCA');
    }
  }
};

/* ---------------- TMS (réplica del mapa en vivo) ---------------- */
const tmsClients = ['Kiosco Don Pepe', 'Jugueterías del Sur', 'Bazar Central', 'Librería Arcoíris', 'Mundo Kids', 'La Casa del Juego', 'Distribuidora Norte', 'Polirrubro Mitre', 'Juguetes Lili', 'Maxikiosco 24'];
const tms: Animator = async ({ root, alive }) => {
  const groups = [...root.querySelectorAll<SVGGElement>('[data-route]')];
  const alertEl = $(root, '.tm-alert');
  type R = {
    g: SVGGElement; path: SVGPathElement; done: SVGPathElement; stops: SVGCircleElement[]; at: number[]; len: number;
    truck: SVGGElement; l1: SVGTextElement; l2: SVGTextElement; row: HTMLElement; name: string; plate: string;
    d: number; speed: number; pause: number; next: number; delay: number; back: boolean; dest: string[]; late: number; stuck: number;
  };
  const routes: R[] = groups.map((g, k) => {
    const path = g.querySelector<SVGPathElement>('.tm-rest')!;
    const done = g.querySelector<SVGPathElement>('.tm-done')!;
    const stops = [...g.querySelectorAll<SVGCircleElement>('.tm-stop')];
    const len = path.getTotalLength();
    done.style.strokeDasharray = `${len} ${len}`;
    const at = stops.map((s) => {
      const sx = +s.getAttribute('cx')!, sy = +s.getAttribute('cy')!;
      let best = 0, bd = Infinity;
      for (let d = 0; d <= len; d += 0.5) {
        const p = path.getPointAtLength(d);
        const dd = (p.x - sx) ** 2 + (p.y - sy) ** 2;
        if (dd < bd) { bd = dd; best = d; }
      }
      return best;
    });
    return {
      g, path, done, stops, at, len,
      truck: g.querySelector<SVGGElement>('.tm-truck')!,
      l1: g.querySelector<SVGTextElement>('.tm-l1')!,
      l2: g.querySelector<SVGTextElement>('.tm-l2')!,
      row: root.querySelector<HTMLElement>(`[data-row="${g.dataset.route}"]`)!,
      name: (g.dataset.name || '').split(' · ')[0], plate: ['AE 412 KD', 'AF 087 RT', 'AD 933 LM', 'AG 120 PX'][k],
      d: 0, speed: 8 + k * 1.5 + Math.random() * 3, pause: 0, next: 0, delay: 0.4 + k * 1.6, back: false, dest: [], late: 0, stuck: 0,
    };
  });
  const place = (r: R) => {
    const d = Math.max(0, Math.min(r.len, r.d));
    const p = r.path.getPointAtLength(d);
    const q = r.path.getPointAtLength(Math.min(r.len, Math.max(0, d + (r.back ? -1 : 1))));
    let ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    if (Number.isNaN(ang)) ang = 0;
    r.truck.setAttribute('transform', `translate(${p.x} ${p.y})`);
    const tx = Math.min(300 - 37, Math.max(37, p.x)) - p.x;
    const ty = p.y < 30 ? 38 : 0;
    r.truck.querySelector('.tm-tag')!.setAttribute('transform', `translate(${tx} ${-19 + ty})`);
    r.truck.querySelector('.tm-arrow')!.setAttribute('transform', `rotate(${ang})`);
    r.done.style.strokeDashoffset = String(r.len - (r.back ? r.len : d));
  };
  const reset = (r: R) => {
    r.d = 0; r.next = 0; r.pause = 0; r.back = false; r.late = rand(-2, 6); r.stuck = 0;
    r.dest = [...tmsClients].sort(() => Math.random() - 0.5).slice(0, r.stops.length);
    r.stops.forEach((s) => s.classList.remove('dest', 'ok', 'fail'));
    r.g.classList.add('planned');
    r.truck.classList.add('home');
    place(r);
  };
  const setRow = (r: R, st: string) => {
    r.row.querySelector('.tm-st')!.textContent = st;
    r.row.querySelector('.tm-n')!.textContent = `${r.stops.filter((s) => s.classList.contains('ok')).length}/${r.stops.length}`;
  };
  const clock = (secs: number) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
  const label = (r: R, kmh: number, secs: number | null, dest: string) => {
    const late = r.late > 0 ? ` <tspan class="late">+${r.late}'</tspan>` : '';
    r.l1.innerHTML = `${r.name.replace('Camión ', 'M')} · ${kmh} km/h${secs !== null ? ' · ' + clock(secs) : ''}${late}`;
    r.l2.textContent = dest;
  };
  let alertT = 0;
  const showAlert = (txt: string) => {
    alertEl.textContent = txt;
    alertEl.hidden = false;
    alertT = 3.5;
  };
  routes.forEach(reset);

  let last = performance.now();
  while (alive()) {
    await new Promise((res) => requestAnimationFrame(res));
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000) * (reduced ? 0.3 : 1);
    last = now;
    if (alertT > 0) { alertT -= dt; if (alertT <= 0) alertEl.hidden = true; }
    for (const r of routes) {
      if (r.delay > 0) {
        r.delay -= dt;
        setRow(r, `${r.plate} · cargando`);
        if (r.delay <= 0) { r.g.classList.remove('planned'); r.truck.classList.remove('home'); }
        continue;
      }
      if (r.pause > 0) {
        r.pause -= dt;
        if (r.pause <= 0) {
          const s = r.stops[r.next];
          const ok = Math.random() > 0.15;
          s.classList.remove('dest');
          s.classList.add(ok ? 'ok' : 'fail');
          if (!ok) showAlert(`⚠ ${r.name}: ${r.dest[r.next]} no recibió (cerrado)`);
          r.truck.classList.remove('stopped');
          r.next++;
          if (r.next >= r.stops.length) r.back = true;
        }
        continue;
      }
      if (r.back) {
        r.d -= r.speed * 2.4 * dt;
        label(r, rand(38, 46), null, '→ Depósito');
        setRow(r, 'Volviendo al depósito');
        if (r.d <= 0) { reset(r); r.delay = 2; }
      } else {
        r.d = Math.min(r.len, r.d + r.speed * dt);
        const target = r.at[r.next];
        const secs = Math.max(0, ((target - r.d) / r.speed) * 50);
        label(r, Math.round(22 + r.speed * 1.6 + Math.sin(now / 900 + r.len) * 4), secs, `→ ${r.stops[r.next] ? r.next + 1 : ''}. ${r.dest[r.next]}`);
        const eta = new Date(Date.now() + secs * 1000);
        setRow(r, `${r.dest[r.next]} · ${String(eta.getHours()).padStart(2, '0')}:${String(eta.getMinutes()).padStart(2, '0')}`);
        if (r.d >= target) {
          r.d = target;
          r.stops[r.next].classList.add('dest');
          r.truck.classList.add('stopped');
          label(r, 0, null, `En destino · ${r.dest[r.next]}`);
          setRow(r, `En destino · parada ${r.next + 1}`);
          r.pause = 1.4;
          if (r.late > 4 && Math.random() < 0.5) showAlert(`⏱ ${r.name} viene ${r.late} min atrasado`);
        }
      }
      place(r);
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
