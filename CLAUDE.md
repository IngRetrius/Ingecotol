# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Reglas de trabajo

- **Frontend**: cada vez que se modifique la interfaz (páginas, secciones, componentes, estilos, colores, textos visibles), cargar primero la skill `frontend-design`, también en cambios pequeños. Si no está instalada, avisar y pedir que se instale antes de empezar.
- Antes de diseñar algo nuevo, investigar referencias en internet si hace falta.
- No inventar datos: las cifras, clientes y proyectos que se publiquen deben tener soporte en los documentos de la empresa.

## Project Overview

**Ingecotol ltda** is a professional corporate website for a telecommunications company. Built with React 19 + Vite 7, featuring a sophisticated animation system with GSAP and smooth scrolling with Lenis.

**Tech Stack:**
- React 19.1.1 with React Router 7.8.2
- Vite 7.1.2 (build tool)
- Tailwind CSS 4.1.12
- GSAP 3.13.0 with ScrollTrigger
- Lenis 1.3.11 (smooth scrolling)

## Development Commands

```bash
pnpm dev      # Start development server (http://localhost:5173)
pnpm build    # Build for production
pnpm preview  # Preview production build
pnpm lint     # Run ESLint
python3 scripts/imagenes.py   # Light WebP versions of every photo (needs Pillow)
python3 scripts/fuentes.py    # TTF -> small WOFF2 (needs fonttools, brotli)
```

## Project Structure

```
blank-studio/
├── src/
│   ├── components/
│   │   ├── common/           # Reusable UI components
│   │   │   ├── AnchorMenu.jsx
│   │   │   ├── MaquetaSede.jsx   # Maqueta 3D del inicio (dos renders)
│   │   │   ├── MapaTolima.jsx    # Mapa de Clientes (relieve + municipios en SVG)
│   │   │   ├── LinkMenu.jsx
│   │   │   ├── SimpleButton.jsx
│   │   │   └── SlideButton.jsx
│   │   └── layout/
│   │       ├── Header.jsx
│   │       └── Layout.jsx
│   ├── pages/
│   │   ├── Tienda.jsx        # Product catalog (masonry grid)
│   │   └── NotFound.jsx      # 404 page
│   ├── sections/             # Main app sections
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── Soluciones.jsx    # Pantalla completa: las 4 soluciones (datos en src/data/soluciones.js)
│   │   ├── Clientes.jsx      # Colegios y empresas (datos en src/data/clientes.js)
│   │   ├── Portfolio.jsx
│   │   └── Contact.jsx
│   ├── hooks/
│   │   └── useLocationHash.js
│   ├── theme/
│   │   └── colors.js         # Centralized color palette
│   ├── router/
│   │   └── rutas.jsx         # Routes, each page downloaded on its own
│   ├── main.jsx
│   ├── prerender.jsx         # Writes a page as HTML (build only)
│   └── index.css             # Global styles + Tailwind
├── public/
│   ├── fonts/                # Oswald + Lato font files
│   ├── icons/
│   └── images/
├── scripts/                  # prerender.js, imagenes.py, fuentes.py, og-image.html
└── [config files]
```

## Routing

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | `Layout.jsx` | Main page with all sections (no intro screen) |
| `/app` | redirect | Old address: goes to `/` (only in `vercel.json`) |
| `/tienda` | `Tienda.jsx` | Product catalog with masonry grid |
| `*` | `NotFound.jsx` | 404 handler |

**Navigation within `/`:** Uses hash-based anchors:
- `#home-section`
- `#about-section`
- `#soluciones-section`
- `#clientes-section`
- `#portfolio-section`
- `#contact-section`

## Color System (Plan 1: Corporativo Tech)

Colors are defined in `src/theme/colors.js`:

```javascript
// Primary Colors
darkBlue: '#0A2342'    // Titles, nav, footer
mediumBlue: '#2f5597'  // Secondary elements, decorative bars
lightBlue: '#4A90E2'   // Accents, cursor, service borders

// Accent Colors
red: '#DC3545'         // CTAs, buttons, registered mark
darkRed: '#A02128'     // Hover states

// Neutral Colors
white: '#FFFFFF'       // Backgrounds, text on dark
techGray: '#E8EEF2'    // Alternate section backgrounds
textGray: '#4A5568'    // Body text
borderGray: '#CBD5E0'  // Lines, separators
```

**Inline usage:** Colors are applied via Tailwind with hex values:
```jsx
<h1 className="text-[#0A2342]">Title</h1>
<button className="bg-[#DC3545] hover:bg-[#A02128]">CTA</button>
```

## Key Components

### MaquetaSede
Home image: two Blender renders of the same office (off without cable / on). `sede-tiempos.webp` stores the cable distance from the rack in gray, so each device lights up when its cable arrives (canvas mask).
- Images in `public/images/inicio/`; source in `08-marketing/maqueta-sede/` (main repo)
- If the model, a cable or the camera changes, regenerate all three images; speed is `RECORRIDO` in the component
- With reduced motion, or if an image fails, it shows the final state
- Text never waits for the animation; it is off with reduced motion

### Soluciones + CableSolucion
Dark wall lit by the active photo: a blurred 48 px copy (`*-luz.webp`) tints the background, the photo continues as a mirrored reflection under a glass text panel (so the panel never cuts the photo), and a red cable links the active word to a socket on the photo edge.
- On change, the cable tip jumps to the new word (GSAP) and the new photo is revealed from the socket (`clip-path`)
- Each photo in `public/images/soluciones/` needs its `-luz.webp` version
- The cable never runs behind or over the words (the owner asked to remove strikethrough-like lines)

### Clientes + MapaTolima
Real relief of Tolima (`public/images/clientes/tolima-*.webp`) with the municipalities where Ingecotol has worked drawn on top in SVG (`src/data/mapaTolima.js`, generated). They light up once, from Ibagué outwards, when the map is in view; pointing at a school or a municipality highlights both in red.
- Source and steps in `08-marketing/mapa-tolima/` (main repo). Keep the map credit line (CC BY 4.0)
- New municipality: add it in `componer.py`, regenerate, and place its label in `rotulos` (MapaTolima.jsx)
- The map is `aria-hidden`: everything it says is also in the list

### About (Nosotros)
One large centered title and the NIT in the bottom right corner, nothing else (owner's decision: no figures, photo, partner names or extra text).

### Portfolio (Ingecotol FC)
Short strip before the contact: the team cut out of its photo (no frame, like the home model), standing behind the contact block that hides their legs; crest, motto and the teachers' discount with the link to the store. All 15 players must be visible at every size. The cutout comes from `08-marketing/equipo-fc/` (main repo). Owner's decision (2026-12-20): it is not in the menu, and the home page shows no products; the store is only in the menu and this link.

### Header
Fixed navigation with collapsible mobile menu.
- Background: Dark Blue (`#0A2342`)
- Entrance and menu animated with CSS (GSAP would flash, because the HTML is already painted); the closed menu is `inert`

### Layout
Main app wrapper with:
- ReactLenis smooth scrolling (synced with GSAP ticker)
- Footer with copyright

## Animation System

**Scroll:** use `src/hooks/useAlBajar.js`, never a loose `ScrollTrigger`. It skips everything with reduced motion; `useMedidasAlBajar` (in Layout) syncs Lenis and re-measures when the page height changes.
- Nothing else fades in while scrolling: text must always be visible
- Scrubbed to the scroll, only two: the cable in Soluciones and the two lines of the title in Nosotros

Other GSAP code must be wrapped in `useGSAP` hook:

```jsx
import { useGSAP } from "@gsap/react";

useGSAP(() => {
  gsap.from(".element", { /* ... */ });
}, []);
```

## Tienda (Product Catalog)

Masonry grid layout using CSS `column-count`:

```css
.masonry-grid {
  column-count: 3;
  column-gap: 1rem;
}

.masonry-item {
  break-inside: avoid; /* Critical for masonry */
}
```

**Categories:** Wearables, Audio, Cables, Accesorios, Impresión
**Product images:** names from `src/data/imagenes.json` (e.g. `tienda/xt88/1`), not paths
**Windows (product, cart):** use `src/hooks/useVentana.js` (focus goes in, Tab stays inside, Escape closes, focus returns)

## Images

Always `<Imagen nombre="carpeta/archivo" sizes="..." />` (`src/components/common/Imagen.jsx`), never a loose `<img>` with the original: it serves the size each screen needs and reserves the space.
- New photo: put the original in `public/images/`, run `scripts/imagenes.py`, use its name. Output goes to `public/images/web/`
- `loading="lazy"` everywhere except the first image of the page, which takes `fetchPriority="high"`
- The browser keeps images for 30 days: if a photo changes, give it a **new file name**

## Fonts

- **Oswald** (variable, 200-700): titles. **Lato** (400 and 700 only): body text
- WOFF2 with the Latin alphabet, in `public/fonts/*.woff2`, preloaded in `index.html`. Another weight or alphabet: add it in `scripts/fuentes.py`

## HTML, SEO and deployment

- `vite build` writes each page as finished HTML (`scripts/prerender.js`): `index.html`, `tienda.html`, `404.html`. New page: add it to `rutas.jsx`, `PAGINAS` and `sitemap.xml`
- The first render must be the same on server and browser: no `window`, `matchMedia`, dates or `localStorage` outside effects
- Never `await` at the top level of `main.jsx`: the pages import from it and the site would look fine but not respond. After touching routes or `main.jsx`, check that buttons work in the **built** version
- Title, description and canonical: `<SEO>` in each page. What is shared by all (share image, structured data) is in `index.html`
- Structured data: only what is on the page or in the Cámara de Comercio. TODO: `streetAddress`
- `vercel.json`: clean URLs, cache headers and a real 404. Do not bring back the rewrite of everything to `index.html`

## Important Patterns

1. **Section IDs:** All sections use `id="{name}-section"` pattern for anchor navigation
2. **Scroll sync:** Lenis smooth scrolling is synced with GSAP ticker in Layout.jsx
3. **State management:** Local state only (useState, useRef), no global state library

## Accessibility

Target WCAG 2.2 AA, checked with axe in every state (last: 2026-12-20, 0 failures).
- `#DC3545` only on white or as a background; on `#E8EEF2` use `#C22A39`, on dark `#FF8E99`
- `#4A90E2` is never small text: on light use `#2f5597`, on dark `#8FAEDD`
- Touch targets of at least 24 px, even when the dot is smaller
- Nothing advances on its own; if a carousel returns, it needs a visible pause button
- Dark areas with buttons carry the class `foco-claro` so the keyboard focus is visible
