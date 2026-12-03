# More Than Survival

An eight-slide visual essay about the plant in Andrew Stanton’s *WALL·E*. The presentation uses Vite, React, TypeScript, and GSAP. Each slide is composed on a 1920 × 1080 stage that scales to fit the display.

## Run locally

Use Node.js 24.

```sh
npm ci
npm run dev
```

Use the left and right arrow keys to move through the deck. Home and End jump to the first and last slide. On touchscreens, swipe horizontally. Animation follows the device’s reduced motion setting.

## Publish on GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open **Actions → Deploy presentation to GitHub Pages → Run workflow**, choose `main`, and run it.
3. Open the URL shown in the workflow’s deployment.

The workflow builds and publishes `dist/`. Vite uses relative asset URLs so the project can run under the repository’s Pages path.

## Edit the deck

Slide copy and image assignments are in `src/slides.tsx`. The layouts, palette, and type are in `src/slides.css`. The WebP illustrations in `src/assets/` were created with built-in ImageGen as original production stills for the essay. They depict a seedling in a boot amid amber scrap towers, a cold starship corridor with a red machine eye, a seedling breaking through cracked concrete, two mechanical grippers reaching toward each other in a dark teal bay, a steel detector lit green around the plant, a tree with the worn boot at its roots, and reclaimed fields and a lone tree at dawn.
