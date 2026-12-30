# Cover Letter Builder

Create a named profile with your background, closing paragraph, full name and optional links. Save the profile, open Cover Letter Builder and choose New letter. Select a profile, enter the company and role and write three paragraphs.

Personalise this letter edits a copy. Changing or deleting the original profile leaves saved letters intact. Choosing another profile replaces the copy. The history and current letter are stored in this browser on this origin. Clearing site data removes them.

Under PDF preview, choose a size from 8 to 18 pt. Use system fonts requests local font access in supported browsers. Open font file accepts a local TTF or OTF file. Font data stays on the device. Each letter remembers its size and font name. After reloading, reconnect the font or select the bundled Liberation Sans.

Preview shows the rendered A4 PDF with one-inch margins. Export PDF checks the current text and blocks downloads over one page. Shorten the letter and retry.

## Development

Install a recent Node.js with npm, Rust with Cargo, wasm-pack and Poppler command-line tools. Run from the project root.

```sh
rustup target add wasm32-unknown-unknown
cd frontend
npm ci
npm run dev
```

Use the localhost URL printed by Vite. Production deployment requires serving the contents of frontend/dist over HTTPS with the WebAssembly MIME type enabled. No application server or external font service is needed.

## Checks

From the project root, run the following commands.

```sh
cargo test --manifest-path renderer/Cargo.toml
cd frontend
npm test
npm run build
node integration/pdf.test.js
npx playwright install chromium
npx playwright test
```

The build compiles the Rust and Typst renderer for WebAssembly. The integration test uses that generated module. Playwright starts the preview server on port 5173.

## Credits

Adapted from cv-builder-browser. See LICENSE for GPL terms. The bundled Liberation Sans font is distributed with its licence in frontend/public/LiberationSans-LICENSE.txt.
