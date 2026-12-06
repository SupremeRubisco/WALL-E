import specimen from '../assets/specimen.webp'
import ruins from '../assets/seed.webp'
import connection from '../assets/connection.webp'
import tree from '../assets/tree.webp'
export { default as portraitCover } from '../assets/specimen-portrait.webp'

export const cover = specimen

export const passages = [
  {
    id: 'surface',
    short: 'Surface',
    title: 'Something breaks through.',
    text: 'The seedling is alive before WALL·E finds it. He has spent centuries stacking up what people threw away. Here, in the smallest crack, something has been doing its own work.',
    still: ruins,
  },
  {
    id: 'roots',
    short: 'Roots',
    title: 'Growth happens out of sight.',
    text: 'A discarded boot gives the seedling a place to take root. In the Axiom, Captain McCrea revives it with water. Follow the roots as they reach into the damp soil.',
    still: specimen,
  },
  {
    id: 'shelter',
    short: 'Axiom',
    title: 'How much protection is enough?',
    text: 'EVE seals the plant away to keep it safe. AUTO keeps the passengers of the Axiom safe for centuries. Try opening the shelter and see what the plant can do with room to grow.',
    still: connection,
  },
  {
    id: 'field',
    short: 'Earth',
    title: 'The work that comes after.',
    text: 'The plant gets humanity home. Then the real work begins. The last image of WALL·E holds on the tree, with the battered boot still at its feet.',
    still: tree,
  },
] as const

export type PassageId = (typeof passages)[number]['id']
