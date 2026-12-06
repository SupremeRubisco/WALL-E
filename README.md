# More Than Survival

An interactive essay about the plant in Andrew Stanton’s *WALL·E*, and what it takes for a living thing to grow. The site uses Vite, React, TypeScript, GSAP, Three.js, React Three Fiber, Drei, and React Postprocessing.

## Run locally

Use Node.js 24.

```sh
npm ci
npm run dev
```

- **`/`** opens the interactive essay. Scroll through the full-screen environments to move the camera and watch the seedling develop. Use the water and shelter sliders to explore how each condition changes the plant. Motion follows your system preference by default. Read Essay opens the original text.
- **`/slide/`** opens the eight-slide visual essay. Use the arrow keys or swipe horizontally. Home and End jump to the first and last slide. The 1920 × 1080 stage scales to fit its viewport and follows your device’s reduced-motion setting.

## Publish on GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `main` to start a deployment. To deploy manually, open **Actions → Deploy presentation to GitHub Pages → Run workflow** and choose `main`.
3. Open the URL shown in the workflow’s deployment.

`npm run build` emits `dist/index.html` and `dist/slide/index.html`. Both entries use relative asset URLs and work at a project path such as `/WALL-E/`. Chapter URLs use fragments, so they also work when opened directly on static hosting.

The design notes are in [DESIGN.md](DESIGN.md). The essay text is in [ESSAY.md](ESSAY.md). Slide content and layout are in `src/slides.tsx` and `src/slides.css`. The original stills in `src/assets/` were created for the essay with ImageGen.
