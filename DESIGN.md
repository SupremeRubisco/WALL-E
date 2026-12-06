# More Than Survival

## Creative direction

A field guide framed like a strip of cinema. The paper header and chapter index hold steady as the view inside changes. The opening still gives the discarded boot the scale of a monument, with the seedling picked out in pale green. The live worlds use tactile, low-poly geometry and weathered surfaces. The boot connects both Earth scenes, down to the crooked sole and loose lace.

The Taste skill's cinema frame informed the composition. Consistent edges, a single view at a time, and original art keep the focus on the essay. The chapter rail is always available, and the scene changes when the reader takes an action.

## Sequence

| Chapter | Reader action | Change in the world |
| --- | --- | --- |
| The Ruins | Clear the debris | The fragments tumble aside. The camera comes down to the boot and the seedling that was already alive. |
| The Encounter | Bring them together | Warm, battered metal meets the pale ceramic of EVE’s gripper. The seedling sits below the space they close. |
| The Directive | Override A113 | Eight steel blades retract. The camera moves into the detector, revealing the plant the mechanism was keeping out of reach. |
| The Return | Water the roots | Water falls around the seedling. The camera pulls back as a tree grows into the light, with the original boot at the base. |

## Visual system

| Element | Style |
| --- | --- |
| Surround | Warm paper `#e7e2d3`, ink `#272820`, and hairline rules `#bdb6a3` |
| Frame | Near-black `#10110c` and warm ivory `#f6edda` |
| Chapter accents | Seedling `#dafa9c`, maintenance bay `#a6e5dc`, directive light `#f2b7a6`, field light `#e4edaa` |
| Titles | Barlow Condensed Bold, uppercase, set on a tight baseline |
| Interface | JetBrains Mono for locations, controls, and chapter numbers |
| Essay copy | System sans-serif, sentence case, with generous line spacing |
| Geometry | Square controls, a narrow frame radius, registration marks, and a four-column chapter rail. On phones the rail becomes two columns and chapter text sits lower in the frame. |

The amber ruin and the green dawn share a horizon and low camera angle. The Axiom uses a different spatial language, with repeated ribs, closed shapes, and small, regular lights. Lighting and fog keep the important object legible at a distance. The illustrated cover and fallback images reuse the visual essay’s original WebP assets.

## Motion and access

- GSAP controls the camera, entry transition, and action timing. Camera moves begin at the current viewpoint when the reader interrupts them. Dragging lets the reader look around a scene.
- Chapter links support direct URLs and browser history. Every story action is a native button with a text result. On chapter entry, keyboard focus moves to the heading. The source essay opens in a native dialog with its original wording.
- The Motion control follows the operating system preference at first. When motion is off, camera cuts and action outcomes appear immediately. The canvas renders on demand in that mode and in a background tab.
- The cover is a still image. One shared WebGL canvas loads when the reader enters a chapter. Still images remain behind the canvas and carry the sequence when WebGL is unavailable.
- Repeated objects such as scrap, grass, and leaves are instanced. Custom shaders supply sky, patina, and particles. Bloom and the higher pixel ratio are reserved for larger displays with a fine pointer.

## Project files

- `src/experience/chapters.ts` holds chapter copy, reactions, and stills.
- `src/experience/experience.css` holds type, color, and layout.
- `src/experience/world/World.tsx` holds the camera shots and render settings. The adjacent files contain the scenes, geometry, and shaders.
- `ESSAY.md` is the source for the essay dialog. `slide/index.html` is the independent slide deck entry.
