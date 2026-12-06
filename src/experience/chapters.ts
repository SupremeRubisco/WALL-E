import seed from '../assets/seed.webp'
import specimen from '../assets/specimen.webp'
import connection from '../assets/connection.webp'
import ship from '../assets/ship.webp'
import detector from '../assets/detector.webp'
import meadow from '../assets/meadow.webp'
import tree from '../assets/tree.webp'

export const cover = seed

export const chapters = [
  {
    id: 'ruins',
    name: 'The Ruins',
    location: 'Earth · The scrap fields',
    title: 'Life was already here.',
    intro: 'WALL·E spends his days stacking the waste humanity left behind. Under the rubble, something has been growing on its own.',
    action: 'Clear the debris',
    result: 'The discarded boot gives the seedling room to keep growing. The first act of care is noticing what has already begun.',
    still: seed,
    after: specimen,
  },
  {
    id: 'care',
    name: 'The Encounter',
    location: 'Axiom · Maintenance bay',
    title: 'Care changes the mission.',
    intro: 'When EVE stores the plant and goes still, WALL·E stays with her. Only later, watching her own recordings, does she understand what he did.',
    action: 'Bring them together',
    result: 'EVE sets the plant aside to help an injured WALL·E. He puts it back in her hands. Each makes room for what the other needs.',
    still: connection,
    after: connection,
  },
  {
    id: 'axiom',
    name: 'The Directive',
    location: 'Axiom · Return detector',
    title: 'A ship built to keep us safe.',
    intro: 'The Axiom keeps its passengers fed, entertained, and seated. Even with Earth showing signs of life, AUTO obeys an old order to stay away.',
    action: 'Override A113',
    result: 'McCrea stands up to AUTO. WALL·E holds the detector open long enough for EVE to deliver the plant. The machine that held them back can take them home.',
    still: ship,
    after: detector,
  },
  {
    id: 'return',
    name: 'The Return',
    location: 'Earth · The first fields',
    title: 'What we choose to nurture.',
    intro: 'Back on Earth, a seedling still needs water, space, and time. The work of making a home is finally in human hands again.',
    action: 'Water the roots',
    result: 'The boot remains at the foot of the tree. What was thrown away helped carry a living thing into the future.',
    still: meadow,
    after: tree,
  },
] as const

export type ChapterId = (typeof chapters)[number]['id']
export type SceneId = ChapterId | 'home'

export function readScene(): SceneId | null {
  const hash = window.location.hash.slice(1)
  if (!hash || hash === 'home') return 'home'
  return chapters.find((chapter) => chapter.id === hash)?.id ?? null
}
