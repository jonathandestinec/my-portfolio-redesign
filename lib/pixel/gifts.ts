import type { Run } from './scene'
import type { Still } from './still'

const clouds: Run[] = [
  [98, 2, 10, '#ffffff'], [95, 3, 18, '#ffffff'], [93, 4, 24, '#ffffff'], [26, 5, 10, '#ffffff'],
  [92, 5, 27, '#ffffff'], [23, 6, 18, '#ffffff'], [94, 6, 2, '#ffffff'], [96, 6, 20, '#eef4fc'],
  [21, 7, 24, '#ffffff'], [20, 8, 27, '#ffffff'], [22, 9, 2, '#ffffff'], [24, 9, 20, '#eef4fc'],
]

/** "A gift for each name": a gift list rolled out on a terrace, with a gift standing at each person on it. For shops that pack gifts and hampers. */
export const GIFTS: Still = {
  src: '/pixel/gifts.png',
  label: 'Pixel scene: a gift list rolled out along a terrace, four people on it, and a gift standing at each name, small to large, in black with gold ribbon',
  layers: [
    { cls: 'px-cloud', runs: clouds },
  ],
}
