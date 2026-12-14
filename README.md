# Ung Vathanakkun — Portfolio Website

A sleek, zero-build-step architectural & commercial film direction portfolio built with semantic HTML, modern CSS custom properties (Dark & Light themes), and vanilla JavaScript.

## Project Structure

- `index.html` — Complete portfolio markup (Hero, Directed Films, Brand & Spatial Worlds, Bio & Approach, Architecture & Urban Studies, Contact & Lightbox Modal)
- `styles.css` — Architectural Charcoal (Dark) & Gallery Alabaster (Light) theme tokens, responsive editorial grid, custom cinema controls, and scroll-reveal motion
- `script.js` — Theme persistence, custom video player controls, brand category filter, case-plate lightbox modal, and one-click email copy
- `assets/` — Self-contained local portraits, calligraphic signature, geometric `K` monogram, institutional seals, brand plates, and directed `.mp4` films
- `serve.ps1` — Zero-dependency Windows PowerShell HTTP server with byte-range video streaming (`206 Partial Content`)

## Preview Locally

Run in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8080
```

Then open `http://localhost:8080/` in your browser.

## Deploy Anywhere

Because there is no build step, you can deploy this folder directly to:
- **Cloudflare Pages** or **Netlify** (drag and drop the `vathanakkun-portfolio` folder)
- **Vercel** (`npx vercel`)
- **GitHub Pages** (push to a repository and enable Pages from the root branch)
