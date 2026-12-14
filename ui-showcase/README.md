# gene.iobio UI library showcase

The same gene.iobio screen (nav bar, variant sidebar, gene card, variant card, Gene list dialog) built with
Vuetify, Nuxt UI, Element Plus and Naive UI, sharing one data file and one SVG track component.

    npm ci
    npm run dev     # http://localhost:5173/ (switcher), or /vuetify.html, /nuxtui.html, /element.html, /naive.html
    npm run build   # multi-page build in dist/

Nuxt UI runs on plain Vite through `@nuxt/ui/vite` (no Nuxt). Its lucide icons are bundled at build time,
so the pages work without the Iconify API. This folder is standalone and does not change the gene.iobio build.

## Nuxt UI theme directions (src/dashboard/)

Three fresh looks for the same screen on Nuxt UI 4's dashboard layout (resizable,
collapsible sidebar, resizable variant panel, navbar, toolbar, command palette on
Ctrl/Cmd+K): `dash-clinical.html` (clean light), `dash-analyst.html` (dense dark)
and `dash-teaching.html` (soft, roomy, opens in Edu mode).

How the theme layer is meant to work in the port:

- `themes/<name>.css` holds tokens only (font, radius, surfaces, impact and
  interpretation colours, track height) and imports `base.css`.
- `themes/<name>.js` is the Nuxt UI app config: primary/neutral palette, default
  component sizes and variants, table density.
- `base.css` exposes app tokens as utilities (`bg-impact-high`, `text-sig`), defines
  `advanced:`, `simple:` and `edu:` custom variants, and has one small block per
  mode that overrides only the tokens that differ.
- `useMode()` sets `data-mode` on `<html>` and returns feature flags per mode
  (flank input, PubMed tab, column set, explanations, glossary). Components use
  `v-if` on those flags instead of CSS hiding.
- No component-scoped styles in the dashboard.
