import specimen from '../assets/specimen.webp'
import ruins from '../assets/seed.webp'
import connection from '../assets/connection.webp'
import tree from '../assets/tree.webp'

export const cover = specimen

export const passages = [
  {
    id: 'surface',
    label: 'The surface',
    title: 'Something breaks through.',
    text: 'The seedling is alive before WALL·E finds it. He has spent centuries stacking up what people threw away. Here, in the smallest crack, something has been doing its own work.',
    still: ruins,
  },
  {
    id: 'roots',
    label: 'Below ground',
    title: 'Growth happens out of sight.',
    text: 'A discarded boot gives the seedling a place to take root. The plant still has to do the growing. See how the roots respond when water reaches them.',
    still: specimen,
  },
  {
    id: 'shelter',
    label: 'The Axiom',
    title: 'How much protection is enough?',
    text: 'EVE seals the plant away. Later, when she sees how WALL·E cared for her, she starts to see him differently. The Axiom’s passengers need room to change, too. Open the shelter and see what happens.',
    still: connection,
  },
  {
    id: 'field',
    label: 'Earth, again',
    title: 'The work that comes after.',
    text: 'The plant gets humanity home. Then the real work begins. The last image of WALL·E holds on the tree, with the battered boot still at its feet.',
    still: tree,
  },
] as const

export type PassageId = (typeof passages)[number]['id']
