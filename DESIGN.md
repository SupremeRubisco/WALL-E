# More Than Survival

## Creative direction

The interactive essay follows a plant from the surface of a ruined Earth, down into its roots, through a mechanical shelter, and back into a living field. A close photograph of a seedling in cracked ground fills the opening screen. Instrument Serif gives the title the scale and pace of a film credit. The green italic line draws its color from the leaves.

The story is one vertical document. An edge-to-edge canvas stays in view during the journey while the prose and controls move with the page. Readers can wheel, swipe, use the scrollbar, follow a direct link, or reverse the camera by scrolling back up. The section layout switches sides on wider displays to keep text away from the subject. On phones, the camera frames the action above the copy.

## Sequence

| Passage | What scrolling or input changes | Essay connection |
| --- | --- | --- |
| The surface | The camera moves through the scrap field and drops toward the boot. | The seedling was growing when WALL·E found it. |
| Below ground | The camera descends through a soil cross-section. The water slider changes visible root branching, moisture, and droplets. | The discarded boot makes room for a process that was already underway. |
| The Axiom | The camera moves around a glass enclosure. The shelter slider shifts its two halves, changes the light, and gives the plant room to spread. | Shelter can preserve life or create the conditions for growth. |
| Earth, again | The camera pulls back as the seedling becomes a tree. The boot stays in view at the tree’s base. | Returning to Earth gives humanity the chance to rebuild. |

The final question leads to the complete text of [ESSAY.md](ESSAY.md). The original presentation remains a separate page at `/slide/`.

## Visual system

| Element | Style |
| --- | --- |
| Ground and ink | Earth black `#151913`, ivory `#f3f0df`, and warm copy `#deded0` |
| Accent | Lichen `#d4ed9e` for the title, section markers, focus rings, and slider controls |
| Closing page | Pale field green `#dce3ba` with deep olive type |
| Display type | Instrument Serif Regular and Italic in sentence case |
| Utility type | JetBrains Mono for location, scroll progress, and controls |
| Text | System sans-serif with short line lengths |

The palette follows the environments. Amber dust gives way to rust-colored strata, a cold glass shelter, and dawn. The cover and static alternatives use the project’s original WebP illustrations. The live environments use low-poly geometry and surface shaders.

## Motion and access

- The camera, chapter cuts, dust, and tree growth follow the same scroll position and reverse with it. Brief cuts carry readers between environments while the text stays legible.
- The soil and shelter controls are native range inputs with keyboard support, value descriptions, and plain-language outcomes.
- The Motion control follows the system’s reduced-motion preference on entry. With motion off, the camera uses a stable composition in each passage and the controls still update the scene.
- One WebGL canvas loads as the story approaches. Illustrated backgrounds and the complete HTML story are available if WebGL fails. The canvas renders on demand and rests between interactions. Bloom loads separately on wider displays with fine pointers.
- The original essay opens in a native dialog. Four real heading sections provide linking, scrolling, and accessible navigation.

## Project files

- `src/experience/chapters.ts` holds the passage copy and stills.
- `src/experience/experience.css` holds layout, color, and type.
- `src/experience/world/World.tsx` defines the four scroll-driven camera paths. The adjacent scene files contain geometry, lighting, and shaders.
