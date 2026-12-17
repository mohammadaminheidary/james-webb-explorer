# James Webb Explorer

A static HTML site about the James Webb Space Telescope.

## Project structure

```text
index.html                  Main page
pages/gallery.html          Gallery placeholder
assets/
  css/tailwind.css          Tailwind source
  css/index.css             Generated CSS
  js/main.js                Browser module entry point
  js/intro-bootstrap.js     Early first-visit marker for the splash
  js/page-loader.js         Golden Mirror Reveal lifecycle
  js/navigation.js          Mobile menu and Scroll Spy
  js/scroll-motion.js       Scroll progress and parallax
  js/scroll-reveal.js       Reveal-on-scroll observer
  js/components.js          Telescope hotspots
  js/gallery.js             Gallery lightbox
  js/space-warp.js          Key Facts canvas animation
  images/                   WebP images, icons and logos
  fonts/                    Local fonts and licenses
scripts/
  check-project.js          Project validation
  optimize-images.py        Image conversion utility
```

## Development

Install Node.js and run `npm ci`. Run `npm run dev` to watch and rebuild Tailwind CSS. In another terminal, serve the project root with `python3 -m http.server 8765` and open http://localhost:8765.

- `npm run build` generates minified CSS.
- `npm test` builds CSS and checks local references, browser module imports and JavaScript syntax.

To convert additional JPG or PNG pictures in `assets/images/picture`, install Pillow and run `python3 scripts/optimize-images.py`. The script writes WebP copies at quality 84 with a maximum dimension of 1920 pixels. Update HTML references after conversion.
