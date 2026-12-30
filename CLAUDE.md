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
│   │   │   ├── MapaTolima.jsx    # Mapa de Clientes (relieve + municipios en SVG + Ibagué en 3D)
│   │   │   ├── LinkMenu.jsx
│   │   │   ├── SimpleButton.jsx
│   │   │   └── SlideButton.jsx
│   │   └── layout/
│   │       ├── Header.jsx
│   │       └── Layout.jsx
│   ├── pages/
│   │   ├── Tienda.jsx        # Store entrance: choose between the two modes
│   │   ├── Paquetes.jsx      # "Paquetes instalados": cameras with installation, fixed prices
│   │   ├── Cotizar.jsx       # "Busca un producto": the whole catalog
│   │   └── NotFound.jsx      # 404 page
│   ├── sections/             # Main app sections
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── Soluciones.jsx    # Pantalla completa: las 4 soluciones (datos en src/data/soluciones.js)
│   │   ├── SolucionesYClientes.jsx # Holds the chosen solution; draws the next two
│   │   ├── Clientes.jsx      # Changes with the chosen solution (datos en src/data/clientes.js)
│   │   ├── LlamadoTienda.jsx # Strip that leads to the store, after Clientes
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
| `/tienda` | `Tienda.jsx` | Entrance: choose between the two modes, already with the place, the category or the search |
| `/tienda/paquetes` | `Paquetes.jsx` | "Paquetes instalados": floor plan, ready packages and made to measure. `?l=casa`, `?l=negocio` |
| `/tienda/cotizar` | `Cotizar.jsx` | "Busca un producto": search, categories, all products; the 6 with a price are the category `?c=con-precio` |
| `/tienda/con-precio` | redirect | Old address: goes to `/tienda/cotizar?c=con-precio` (only in `vercel.json`) |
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
Dark wall lit by the active photo: a blurred 48 px copy (`*-luz.webp`) tints the background, the photo continues as a mirrored reflection under a glass text panel (so the panel never cuts the photo), and one white network cable with red RJ45 plugs (owner's choice, 2026-12-23) links the active word to a socket on the photo edge.
- One single cable (owner's request): on change, the socket end stays plugged in and the word plug unplugs, travels up or down beside the list and plugs into the new word, in one GSAP motion (`viajar`). The path is planned before leaving, as one outward curve: the outer envelope of the corners of every word band it crosses (real text height: Oswald descenders go past the button box), rounded, and walked by distance along the curve, not by height. Following each word's outline made steps (De Software ↔ Educativas jumped sideways 40 px in 3 frames, 2026-12-23). It leaves straight towards the new word (the released word moves away by itself as it loses its indent) and arrives sideways to plug in. Passing words are cleared by `SACA`, less when the cable would not have room to bend before the socket (1024). Beside the panel text the cable may not bulge to the right. Changing again mid-trip continues from where it is
- Choosing a solution: click, tap or arrow keys; with a mouse, also hovering a word for 90 ms (`ESPERA_PUNTERO`). Hover only counts when the mouse really moves (`movementX/Y`, on `pointermove`): scrolling with the pointer still passes the words under it and the browser reports it as entering them, which changed the solution while scrolling (owner's request 2026-12-23: on the phone it only changes with a tap)
- The text changes at once; the photo changes when the plug plugs into the new word (`alConectar` → `foto` in Soluciones, owner's request 2026-12-23) and is revealed from the socket (`clip-path`)
- `ResizeObserver` also fires when it starts observing: the component ignores calls without a real size change, otherwise they cut the trip before its first frame and the plug jumps
- Route (`camino` in the component): out of the word plug horizontally; if the socket is almost level it arrives from the side (S curve), otherwise it bends and arrives vertically, like a cable hanging from a wall outlet. Never tighter than `RADIO_MIN`: with no room it bulges slightly over the photo instead of kinking
- The desktop socket sits 12 px towards the wall so the cable climbs beside the photo and never over the panel text; the phone socket is far right so the cable has room to bend
- Each photo in `public/images/soluciones/` needs its `-luz.webp` version
- Only the visible photo is downloaded at first; the other three when the section enters the screen (`cerca`). `loading="lazy"` alone does not do it: stacked hidden images count as visible
- The cable never runs behind or over the words (the owner asked to remove strikethrough-like lines). After changing fonts, sizes or the socket, check every tab at 1024x768, 1280x720 and 1366x768 (the narrowest gaps)

### Clientes + MapaTolima
Real relief of Tolima (`public/images/clientes/tolima-*.webp`) with the municipalities drawn on top in SVG (`src/data/mapaTolima.js`, generated). The chosen solution is one single state (`SolucionesYClientes`): choosing in Soluciones also changes the title, the content and the map of Clientes, and the four buttons of Clientes change Soluciones (owner's request, 2026-12-28).
- Colegios: the municipalities light up from Ibagué outwards; pointing at a school or a municipality highlights both in red. Empresas: the whole department lights up. Gobierno: Ibagué rises out of the map, large. Software: the map moves in and tilts until only Ibagué is left, as a 3D model covered with a real satellite photo, with a laptop and a phone on it (owner's choice, 2026-12-28, after a version with little shops, trees and four screens felt "too loaded and synthetic": do not add things back)
- The change depends on where it comes from (owner's request, 2026-12-28): Ibagué never turns off and everything comes out of it and goes back to it. Colegios/Empresas → Gobierno/Software: first the rest folds back, then Ibagué moves. Gobierno/Software → Colegios/Empresas: first Ibagué lands, then the rest lights up. Gobierno ↔ Software: the raised Ibagué itself becomes the satellite one. All the pieces are always in the DOM; only `data-vista` and `data-desde` change, and the waits (`--sale`, `--espera`, `--paso`) are in `index.css`. Never reset the map between two tabs. After touching it, check the 12 changes, and clicking fast
- No "Ibagué" label in Software (owner's decision, 2026-12-28)
- If the solution was chosen above, the map turns off and plays its change when it comes into view
- The two Ibagué images always share the exact size and place that Ibagué has at that moment. Their measures in `index.css` (`--ix`, `--iy`, 370 and 400 units, 0.6428, 58.18 %) come from `08-marketing/maqueta-software/maqueta.py` (main repo): change both together
- Owner's decisions (2026-12-28): "Más de 20 colegios" and the Gobierno title are the owner's wording; Gobierno shows no contract figures, SECOP or municipalities other than Ibagué; Software shows no client names nor screens of real systems (the two screens in the model are invented)
- Source and steps in `08-marketing/mapa-tolima/` (main repo). Keep the map credit line (CC BY 4.0) and, in Software, the one of the satellite photo (`foto` in clientes.js)
- New municipality: add it in `componer.py`, regenerate, and place its label in `rotulos` (MapaTolima.jsx)
- The map is `aria-hidden`: what it says is also in the text

### About (Nosotros)
One large centered title and the NIT in the bottom right corner, nothing else (owner's decision: no figures, photo, partner names or extra text).

### Portfolio (Ingecotol FC)
Short strip before the contact: the team cut out of its photo (no frame, like the home model), standing behind the contact block that hides their legs; crest, motto and the teachers' discount with the link to the store. All 15 players must be visible at every size. The cutout comes from `08-marketing/equipo-fc/` (main repo). Owner's decision (2026-12-20): it is not in the menu, and the home page shows no products.

### Calls to action on the home page
The home page has one goal: that companies and schools book the visit. The store is for whoever already knows what they need (owner's request, 2026-12-26: a small call to the store that does not take away from the visit).
- **Red belongs to the visit** (and to quoting a solution by WhatsApp). The visit is asked in the header, the first screen and after Clientes, always with `ENLACE_VISITA` (`src/data/soluciones.js`): the message says it comes from the page, so visits can be counted
- The store appears as a text link on the first screen ("Cotizar en la tienda") and in the strip after Clientes (`LlamadoTienda`), with a dark blue button. Never before the visit, never in red, never as a product grid
- The strip is only text and one button. A plan with a package price was tried and removed (2026-12-26): it repeated what `/tienda` shows one tap later, gave a second destination and moved next to the visit button
- **Contact data** (owner's request, 2026-12-30): the numbers and the email live in `src/data/soluciones.js`. `WHATSAPP_EMPRESAS` ("Atención a empresas") is the number used to call companies; every button of the site and the store opens it too, through `WHATSAPP_BOTONES`; `WHATSAPP_VENTAS` is only listed in the contact block. The email is `ventas@ingecotol.com`, written again in `index.html` (data for Google). The brochure PDF repeats both: it is made in `08-marketing/brochure/` (main repo)
- "Cotizar" alone is not used in the header any more: it led to the contact block and was confused with quoting in the store

### Header
The same header on every page, store included (owner's request, 2026-12-26: the logo had another size in the store). Same logo, height and menu; in the store (`enTienda`) it does not stay fixed and the red button ("Agende su visita") becomes "Escríbenos", with the same width so the menu does not move. The store page is downloaded when someone points at "Tienda" or opens the menu, so the click does not wait.
- Background: Dark Blue (`#0A2342`)
- Entrance and menu animated with CSS (GSAP would flash, because the HTML is already painted); the closed menu is `inert`

### Layout
Main app wrapper with:
- ReactLenis smooth scrolling (synced with GSAP ticker)
- Footer with copyright

## Animation System

**Scroll:** use `src/hooks/useAlBajar.js`, never a loose `ScrollTrigger`. It skips everything with reduced motion; `useMedidasAlBajar` (in Layout) syncs Lenis and re-measures when the page height changes. To measure, ScrollTrigger scrolls to 0 and back: with CSS smooth scrolling on, Safari cut the way back and left the page at the top, so the hook turns it off while measuring. After changing it, test the buttons of Clientes in WebKit.
- Nothing else fades in while scrolling: text must always be visible
- Scrubbed to the scroll, only two: the cable in Soluciones and the two lines of the title in Nosotros

Other GSAP code must be wrapped in `useGSAP` hook:

```jsx
import { useGSAP } from "@gsap/react";

useGSAP(() => {
  gsap.from(".element", { /* ... */ });
}, []);
```

## Tienda

One store with two modes and **a single sheet** (owner's request, 2026-12-26: two stores that work differently are not allowed). `/tienda` is the entrance; inside, two large tabs (`src/components/tienda/Modos.jsx`), which are also the page title, switch modes without going back. Both modes share the frame (`src/components/tienda/Marco.jsx`), the card, the product window and the sheet (`src/components/cotizador/`), and all the styles (`src/pages/tienda.css`). Anything new goes in both.
- **White background, like the home page** (owner's request, 2026-12-26): dark blue is only for the header, the footer and the sheet bar on phones. The sticky search bar and the title strip are white over the gray table
- **This repository is public**: never write supplier names, costs or how the catalog is made here
- `src/data/catalogo.json`, `src/data/categorias.json` and `public/catalogo/` are generated: never edit by hand. Products with a price are edited in `src/data/conPrecio.js`, installed cameras in `src/data/paquetes.js`
- `src/lib/catalogo.js`: loads the catalog once, and the search (accents, typos, synonyms, part numbers). Words customers use that find nothing go in `FRASES` or `SINONIMOS`; what should come first, in `PREFERIDOS`
- `src/lib/cotizacion.js`: the sheet (`localStorage`) and the WhatsApp message. Ids: a number is the catalog, `p1`-`p6` have a price, `p11`-`p16` plus a letter (`a` no memory card, `b` 32 GB, `c` 128 GB) are installed cameras, `p17` is taking power to a camera, `x…` was typed by the customer. An id is never reused. What does not fit in the message travels in the `?lista=` link, so nothing is lost
- **A product without a photo shows our own drawing** (owner's request, 2026-12-28: the gray icon looked bad for the brand). `scripts/dibujos.py` draws them (`public/dibujos/*.svg`: only the site colors, red once per drawing); `src/lib/dibujos.js` chooses which one from the type and the start of the name; a program gets a box with its name (`Ilustracion.jsx`). It must always look like a drawing, with our seal, and the product window says so: never a rendered image that could pass for the real product. New kind of product: add its drawing in the script, run it, and add its rule in `POR_TIPO`
- The customer's name, school and city are never stored: they only go in the message
- State lives in the URL (`c` category, `t` type, `m` brand, `q` search, `u` use, `g` level, `i` printer, `ver` product, `hoja` sheet on phones) so Back, reload and sharing work (`src/hooks/useEncima.js`)
- **Choosing a filter never moves the page** (owner's request, 2026-12-28: every choice in the guide jumped back to the top). What was touched stays at the same height on the screen (`filtrar` in Cotizar.jsx). Only searching or opening another category goes to the start (`alInicio`)
- **Filters never use View Transitions** (owner's report, 2026-12-28: tapping options quickly looked like the site was going down or reloading). While one runs it covers the page and swallows every tap (20 of 60 got through), and the list went blank each time. New cards fade in from 40 % (`llegan` in `src/lib/movimiento.js`); the ones that stay do not blink. A double tap on an option chooses it, it does not choose and remove it
- Safari rejects more than 100 URL changes in 10 seconds and React Router answers by reloading the page: `main.jsx` catches it and brings the URL up to date later
- Any mix of filters in the URL must open: a printer use (`u`) with toner or ink crashed the page until 2026-12-28. Each tap starts from the router state (`useParametros`), never from `window.location`
- Searching always covers the whole catalog: inside a category it would say something does not exist when it is in another one
- WhatsApp opens through a real `<a>`: `window.open` gets blocked on phones
- The page scrolls with `overflow-x: clip`, never `hidden`: it would stop the search bar and the sheet from staying in view
- The wide categories (`ANCHAS` in Portada.jsx) only close the grid without gaps at positions 1, 6, 7 and 12
- The sheet (audit of 2026-12-28): at 500 px of height or less the whole sheet scrolls and only its title and "Enviar por WhatsApp" stay fixed; "Quitaste… Deshacer" floats above the total; the minus and plus buttons use `aria-disabled`, never `disabled`, so the keyboard keeps its place; changes are announced with `src/hooks/useAviso.js`. The message says "Vengo de la página web." so visits can be counted

**Paquetes instalados** (owner's request, 2026-12-26: packages first, the catalog behind)
- The floor plan is the menu: a red dot is a camera in the package, a dashed "+" adds one. `src/components/paquetes/Plano.jsx` draws it from `lugares` (600×420); the cone is the real angle of the lens, cut by the walls of the room, and a dashed arc means the camera turns
- A ready package is only a choice of dots, cameras and memory: its price is the sum of its parts (`src/lib/paquete.js`), never typed by hand, so the plan, the total, the sheet and the message always agree
- Indoor and outdoor cameras are chosen separately: they are different models with a different installation price
- What the price includes and does not (outlet farther than 3 m, more than four cameras, outside Ibagué) is written on the page, in "Antes de pedirlo": change it there if the price rule changes. The outlet distance is agreed by WhatsApp, there is no counter; `p17` stays for sheets saved before
- **Short, and straight to WhatsApp** (owner's request, 2026-12-29: too much information, and people end up writing by WhatsApp anyway). With an empty sheet the red button is "Pedir por WhatsApp" and opens the chat with the order written, without asking for a name. "Agregar a tu hoja" is at the end, for whoever wants other products too. The same thing is never said twice: do not bring back separate summary and settings blocks
- **Only one red button at a time** (owner's request, 2026-12-26). With something in the sheet, everything goes out from the sheet. Once a package is in it, the sheet follows the plan (`poner` in Paquetes.jsx): there is no update button. While looking at a package that is not in the sheet, the red one is "Agregar" or "Cambiar por este", and the sheet is an outlined "Revisar"
- On a computer the sheet only shows here when it has something (`data-sola` in Marco.jsx)
- **Units are always said** (owner's request, 2026-12-28: people could not tell how many cameras and memories they were buying). `unidades` in `src/lib/paquete.js` writes them once. "Lo que llevas, ajústalo a tu gusto" (`src/components/paquetes/Llevas.jsx`) is one list: each row draws one picture per unit and opens in place to change the model or the memory. The buttons say what they change and look like buttons, so it is clear that it can be customized; the options open inside their own outlined box (owner's request, 2026-12-29). In the sheet each camera says how many memories it carries (`detalleDe`), and the phone bar counts cameras, not rows (`cuentaDe`, both in `src/lib/cotizacion.js`)
- Each row keeps the plan it came from (`plano`) and its rooms (`lugares`), so on reload the plan shows what is in the sheet (`deLaHoja` in `src/lib/paquete.js`). Changing the quantity by hand in the sheet breaks that link on purpose

**Guide by use and budget** (owner's request, 2026-12-28: customers do not understand part numbers, and quoting something far from their budget loses the sale). `src/components/cotizador/Guia.jsx`, in computers, tablets, cameras, printers, wifi and UPS
- Two questions: what it is for (`u` in the URL) and how much to invest (`g`: `basica`, `media`, `alta`). Without prices, the budget is said as how many basic ones it is worth, drawn one by one ("Vale lo de 3 básicos o más"). The multiples (`veces`, for each use), the uses and the level of each product come in `catalogo.json`; the words are in `src/data/guias.js`
- A level that does not exist for a use stays visible, off, and says why ("Para estudiar no hace falta"). A product without a level has no label and goes last: do not guess one
- "Agregar sin escoger modelo" puts the use and level in the sheet (`elegir`, id `x-…`): the message says "propónganme el modelo"
- The label also shows on the card, the product window (with a link to a cheaper level for the same use) and the sheet. While searching there is no guide, only labels
- In wifi and UPS each use has its own levels (`porUso` in `catalogo.json`): a basic UPS for a server costs more than the best one for a computer. The budget question only shows after choosing the use, and the label always says for what ("Gama básica para un servidor")
- **Ink and toner go by printer** (`GuiaImpresora.jsx`, `src/lib/impresoras.js`): model (`i` in the URL) and then original or generic (`g=original|generico`). Which printer uses what is generated (`compatibles` in `catalogo.json`): never typed here. "Agregar los 4" adds one of each colour and only shows when that quality has them all. A printer that is not on the list is asked for in the sheet. The product window says which printers it is for, and a printer links to its ink or toner
- Computers whose name says FreeDOS, Linux or no system show "No trae Windows" (`sinWindows` in `src/lib/catalogo.js`)

**Motion**: every movement answers something the person did; nothing appears on scroll. With reduced motion, or without View Transitions, everything works the same and changes at once.
- From the home page to the store the header does not move (`encabezado`); the home content (`inicio`) fades out and the entrance comes in, one part after another
- What is touched at the entrance is what continues: the plan grows into the big one (`plano-…`), the category photo goes to its title, the search box moves up (`caja`). They only get their name when going to that page or coming back (`useViewTransitionState`): with a fixed name they would float outside their panel when arriving from the home page
- What travels needs `z-index` in its `::view-transition-group`, or the panel that comes in covers it
- Smooth scrolling is only on while the home page is open (`data-suave`, Layout.jsx): arriving or going back opens it where it was, without running through the whole page
- Each area is named after what it shows (`zona-…`): when the content changes, the old leaves before the new enters. A fixed name would show both texts on top of each other
- The photo grows into the product window (`foto-producto`), and the category photo into its title (`foto-categoria`)
- `src/lib/movimiento.js`: on adding, the photo flies to its row (or to the bar, whose number goes up when the photo arrives), and removed rows close
- View Transitions stay for going from one page, category or product window to another. A tap that lands during one, 300 ms or more after the last, ends it and goes to what is underneath (`noPerderToques`)
- Check changes frame by frame (animations slowed to 5 %), not at normal speed
- Also tap quickly (every 80 to 350 ms) in Chromium and WebKit, and count that every tap did something

## Images

Always `<Imagen nombre="carpeta/archivo" sizes="..." />` (`src/components/common/Imagen.jsx`), never a loose `<img>` with the original: it serves the size each screen needs and reserves the space.
- New photo: put the original in `public/images/`, run `scripts/imagenes.py`, use its name. Output goes to `public/images/web/`
- `loading="lazy"` everywhere except the first image of the page, which takes `fetchPriority="high"`
- The browser keeps images for 30 days: if a photo changes, give it a **new file name**

## Fonts

- **Oswald** (variable, 200-700): titles. **Lato** (400 and 700 only): body text
- WOFF2 with the Latin alphabet, in `public/fonts/*.woff2`, preloaded in `index.html`. Another weight or alphabet: add it in `scripts/fuentes.py`
- While they load, `Oswald reemplazo` and `Lato reemplazo` (`src/index.css`) show Arial or Roboto at the same width and height, so the home title and buttons do not jump (2026-12-26). Always use `var(--font-family-oswald)` / `var(--font-family-lato)`, never the font name alone. If a font or the home text changes, check with slow fonts that the lines break the same, above all at 384-393 px

## HTML, SEO and deployment

- `vite build` writes each page as finished HTML (`scripts/prerender.js`): `index.html`, `tienda.html`, `tienda/paquetes.html`, `tienda/cotizar.html`, `404.html`. New page: add it to `rutas.jsx`, `PAGINAS` and `sitemap.xml`
- The first render must be the same on server and browser: no `window`, `matchMedia`, dates or `localStorage` outside effects
- Never `await` at the top level of `main.jsx`: the pages import from it and the site would look fine but not respond. After touching routes or `main.jsx`, check that buttons work in the **built** version
- Title, description and canonical: `<SEO>` in each page. What is shared by all (share image, structured data) is in `index.html`
- Structured data: only what is on the page or in the Cámara de Comercio. No street address (owner's decision)
- `vercel.json`: clean URLs, cache headers and a real 404. Do not bring back the rewrite of everything to `index.html`
- Security headers, also in `vercel.json`: the browser only runs code, images and requests from this same site, and no other page can show it in a frame. Something from outside (analytics, a map, a video, a font) is blocked until its address is added to `Content-Security-Policy`. An inline script needs its hash there: the build fails if the one in `prerender.js` does not match. The brochure is left out so PDF viewers open it

## Important Patterns

1. **Section IDs:** All sections use `id="{name}-section"` pattern for anchor navigation
2. **Scroll sync:** Lenis smooth scrolling is synced with GSAP ticker in Layout.jsx
3. **State management:** Local state only (useState, useRef), no global state library

## Accessibility

**Windows (product, sheet):** use `src/hooks/useVentana.js` (focus goes in, Tab stays inside, Escape closes, focus returns)

Target WCAG 2.2 AA, checked with axe in every state (last: 2026-12-20, 0 failures).
- `#DC3545` only on white or as a background; on `#E8EEF2` use `#C22A39`, on dark `#FF8E99`
- `#4A90E2` is never small text: on light use `#2f5597`, on dark `#8FAEDD`
- Touch targets of at least 24 px, even when the dot is smaller
- Nothing advances on its own; if a carousel returns, it needs a visible pause button
- Dark areas with buttons carry the class `foco-claro` so the keyboard focus is visible
