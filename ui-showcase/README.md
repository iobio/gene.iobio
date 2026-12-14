# gene.iobio UI library showcase

The same gene.iobio screen (nav bar, variant sidebar, gene card, variant card, Gene list dialog) built with
Vuetify, Nuxt UI, Element Plus and Naive UI, sharing one data file and one SVG track component.

    npm ci
    npm run dev     # http://localhost:5173/ (switcher), or /vuetify.html, /nuxtui.html, /element.html, /naive.html
    npm run build   # multi-page build in dist/

Nuxt UI runs on plain Vite through `@nuxt/ui/vite` (no Nuxt). Its lucide icons are bundled at build time,
so the pages work without the Iconify API. This folder is standalone and does not change the gene.iobio build.
