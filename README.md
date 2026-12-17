# James Webb Explorer

A static HTML site about the James Webb Space Telescope.

## Development

Install Node.js and run `npm ci`. Run `npm run dev` to watch and rebuild Tailwind CSS. In another terminal, serve the project root with `python3 -m http.server 8765` and open http://localhost:8765.

- `index.html` contains the main page.
- `page/gallery.html` is currently an empty placeholder.
- `assets/style/tailwind.css` is the Tailwind source. `assets/style/index.css` is generated.
- `assets/image/` contains WebP images and `assets/fonts/` contains local fonts.
- `npm run build` generates minified CSS.
- `npm test` builds CSS and checks local asset references.

To convert additional JPG or PNG pictures in `assets/image/picture`, install Pillow and run `python3 scripts/optimize-images.py`. The script writes WebP copies at quality 84 with a maximum dimension of 1920 pixels. Update HTML references after conversion.
