# James Webb Explorer

A static HTML site about the James Webb Space Telescope.

## Project structure

```text
index.html                  Main page
pages/gallery.html          Gallery placeholder
assets/
  css/tailwind.css          Tailwind source
  css/index.css             Generated CSS
  js/navigation.js          Mobile navigation behavior
  images/                   WebP images, icons and logos
  fonts/                    Local fonts and licenses
scripts/
  check-project.js          Project validation
  optimize-images.py        Image conversion utility
```

## Development

Install Node.js and run `npm ci`. Run `npm run dev` to watch and rebuild Tailwind CSS. In another terminal, serve the project root with `python3 -m http.server 8765` and open http://localhost:8765.

- `npm run build` generates minified CSS.
- `npm test` builds CSS and checks local references and JavaScript syntax.

To convert additional JPG or PNG pictures in `assets/images/picture`, install Pillow and run `python3 scripts/optimize-images.py`. The script writes WebP copies at quality 84 with a maximum dimension of 1920 pixels. Update HTML references after conversion.
