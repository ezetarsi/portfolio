# Portfolio · Eze

Sitio estático hecho con [Astro](https://astro.build). Sin frameworks de UI: CSS propio + un poco de TypeScript para las animaciones.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/ (HTML/CSS/JS estático)
npm run preview  # sirve dist/ localmente
```

## Dónde se edita cada cosa

| Qué | Archivo |
| --- | --- |
| Perfil, links, stack, experiencia | `src/data/profile.ts` |
| Proyectos (título, descripción, tags, tipo de preview) | `src/data/projects.ts` |
| Previews animadas (UI ficticia) | `src/components/previews/*.astro` |
| Lógica de las animaciones y datos de ejemplo | `src/scripts/previews.ts` |
| Dominio | `site` en `astro.config.mjs` |

Tipos de preview disponibles: `dashboard`, `scanner`, `orders`, `terminal`, `chat`, `kanban`.
Para agregar uno nuevo: crear el componente en `src/components/previews/`, sumarlo al mapa de `Preview.astro` y agregar su animador en `src/scripts/previews.ts`.

Las animaciones solo corren mientras la card está visible y respetan `prefers-reduced-motion`.

## Deploy

`npm run build` deja todo en `dist/`; cualquier servidor estático (Nginx, Caddy, Cloudflare Pages, Netlify, GitHub Pages) lo sirve tal cual.
