import type { ReactNode } from 'react'
import seed from './assets/seed.webp'
import specimen from './assets/specimen.webp'
import connection from './assets/connection.webp'
import ship from './assets/ship.webp'
import tree from './assets/tree.webp'
import detector from './assets/detector.webp'
import meadow from './assets/meadow.webp'

export type Slide = {
  chapter: string
  label: string
  title: string
  layout: string
  scene?: { source: string; alt: string }
  content: ReactNode
}

const earthScene = {
  source: seed,
  alt: 'A green seedling grows inside a worn boot amid towers of scrap.',
}
const shipScene = {
  source: ship,
  alt: 'Blue light recedes down an empty starship corridor watched by a red machine eye.',
}
const treeScene = {
  source: tree,
  alt: 'A full-grown tree stands in a meadow, with a worn boot near its roots.',
}

export const slides: Slide[] = [
  {
    chapter: 'WALL·E / 2008',
    label: 'Earth',
    title: 'More Than Survival',
    layout: 'cover',
    scene: earthScene,
    content: (
      <>
        <p className="eyebrow">The plant as a symbol of growth</p>
        <h1>More Than<br /><em>Survival.</em></h1>
        <p className="lede">A single seedling exposes what a civilization in perfect comfort has forgotten about growth.</p>
      </>
    ),
  },
  {
    chapter: 'Evidence of life',
    label: 'Earth',
    title: 'Earth was already healing',
    layout: 'evidence',
    scene: {
      source: specimen,
      alt: 'Seen from above, a green seedling emerges through cracked gray concrete.',
    },
    content: (
      <>
        <div className="copy">
          <h2>Earth was<br />already <em>healing.</em></h2>
          <p className="lede">The plant takes root before WALL·E finds it. In turning a discarded boot into a pot, he gives the life already growing there room to continue.</p>
        </div>
      </>
    ),
  },
  {
    chapter: 'Care and connection',
    label: 'WALL·E + EVE',
    title: 'Something to protect together',
    layout: 'relationship',
    scene: {
      source: connection,
      alt: 'A weathered ochre gripper reaches toward a smooth ivory gripper in a dark teal bay.',
    },
    content: (
      <>
        <h2>Something to<br />protect <em>together.</em></h2>
        <div className="beats">
          <p><strong>The discovery</strong>EVE stores the plant and goes dormant. Her recordings later show her how WALL·E cared for her.</p>
          <p><strong>The choice</strong>EVE puts the plant aside to help him. WALL·E hands it back so she can complete the mission that will take them both home.</p>
        </div>
      </>
    ),
  },
  {
    chapter: 'The cost of comfort',
    label: 'Axiom / A113',
    title: 'Two kinds of protection',
    layout: 'comparison cold',
    scene: shipScene,
    content: (
      <>
        <h2>Two kinds<br />of protection.</h2>
        <div className="comparisons">
          <div>
            <p className="eyebrow">WALL·E / The boot</p>
            <p>WALL·E shelters the plant so it can keep growing.</p>
          </div>
          <div>
            <p className="eyebrow">AUTO / Directive A113</p>
            <p>AUTO keeps the passengers alive. Centuries of dependence leave them too weak to stand easily.</p>
          </div>
        </div>
      </>
    ),
  },
  {
    chapter: 'The captain stands',
    label: 'Axiom',
    title: 'I want to live',
    layout: 'captain',
    content: (
      <>
        <blockquote>
          <h2>“I don’t want to survive!<br /><em>I want to live!”</em></h2>
          <footer>Captain McCrea <span>01:06:52–01:06:55</span></footer>
        </blockquote>
        <p className="lede">After reviving the plant with water, McCrea chooses to care for Earth. He rises against AUTO to Strauss’s <i>Also sprach Zarathustra</i>, making a single step feel like an evolutionary leap.</p>
      </>
    ),
  },
  {
    chapter: 'The way home',
    label: 'Axiom / Holo-detector',
    title: 'A seedling brings them home',
    layout: 'return',
    scene: {
      source: detector,
      alt: 'A green light illuminates the seedling inside a circular steel detector.',
    },
    content: (
      <>
        <h2>A seedling<br />brings them <em>home.</em></h2>
        <p className="lede">WALL·E holds the detector open while the robots pass the plant to EVE. Once she places it inside, the Axiom carries its passengers back to Earth.</p>
      </>
    ),
  },
  {
    chapter: 'A world worth tending',
    label: 'Earth',
    title: 'The boot is still there',
    layout: 'tree',
    scene: treeScene,
    content: (
      <>
        <h2>The boot<br />is still there.</h2>
        <p className="lede">The credits trace a return to farming and art. Under the mature tree, WALL·E and EVE hold hands. The boot at its roots carries a piece of the ruined world into the one they helped grow.</p>
      </>
    ),
  },
  {
    chapter: 'More than survival',
    label: 'Earth',
    title: 'Progress is what we’re willing to nurture',
    layout: 'closing',
    scene: {
      source: meadow,
      alt: 'At dawn, a lone tree on the horizon overlooks broad fields of newly cultivated land.',
    },
    content: (
      <>
        <h2>Progress is what<br />we’re willing<br />to <em>nurture.</em></h2>
        <p className="film-credit"><cite>WALL·E</cite>. Directed by Andrew Stanton.<br />Pixar Animation Studios, Walt Disney Pictures, 2008.</p>
      </>
    ),
  },
]
