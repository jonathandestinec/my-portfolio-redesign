import type { Run } from './scene'
import type { Still } from './still'

const clouds: Run[] = [
  [184, 8, 10, '#ffffff'], [181, 9, 18, '#ffffff'], [179, 10, 24, '#ffffff'], [178, 11, 27, '#ffffff'],
  [14, 12, 10, '#ffffff'], [180, 12, 2, '#ffffff'], [182, 12, 20, '#eef4fc'], [11, 13, 18, '#ffffff'],
  [9, 14, 24, '#ffffff'], [8, 15, 27, '#ffffff'], [10, 16, 2, '#ffffff'], [12, 16, 20, '#eef4fc'],
]

const ripples: Run[] = [
  [175, 62, 4, '#8fb6e4'], [8, 63, 3, '#8fb6e4'], [23, 64, 8, '#8fb6e4'], [188, 64, 4, '#8fb6e4'],
  [7, 66, 3, '#8fb6e4'], [19, 67, 4, '#8fb6e4'], [12, 68, 3, '#8fb6e4'], [194, 69, 4, '#8fb6e4'],
  [34, 70, 8, '#8fb6e4'], [199, 71, 3, '#8fb6e4'], [11, 73, 6, '#8fb6e4'], [9, 74, 4, '#8fb6e4'],
  [18, 74, 6, '#8fb6e4'], [36, 74, 4, '#8fb6e4'], [175, 74, 4, '#8fb6e4'], [185, 74, 4, '#8fb6e4'],
  [5, 75, 4, '#8fb6e4'], [54, 75, 3, '#8fb6e4'], [5, 76, 3, '#8fb6e4'], [32, 76, 8, '#8fb6e4'],
  [0, 79, 6, '#8fb6e4'], [17, 79, 8, '#8fb6e4'], [2, 85, 6, '#8fb6e4'], [23, 85, 4, '#8fb6e4'],
  [19, 90, 6, '#8fb6e4'], [15, 91, 8, '#8fb6e4'], [99, 91, 8, '#8fb6e4'], [115, 91, 8, '#8fb6e4'],
  [159, 91, 4, '#8fb6e4'], [21, 92, 3, '#8fb6e4'], [115, 92, 6, '#8fb6e4'], [150, 92, 4, '#8fb6e4'],
  [107, 93, 6, '#8fb6e4'], [127, 93, 6, '#8fb6e4'], [9, 94, 6, '#8fb6e4'], [205, 94, 8, '#8fb6e4'],
  [94, 95, 4, '#8fb6e4'], [138, 95, 4, '#8fb6e4'], [160, 95, 8, '#8fb6e4'],
]

/** "A cake shop by the river": four cakes in the window, each with a tag. For shops with cakes ready to go. */
export const SHOP: Still = {
  src: '/pixel/shop.png',
  label: 'Pixel scene: a small cake shop beside a river, with four cakes in the window, each with a tag',
  layers: [
    { cls: 'px-cloud', runs: clouds },
    { cls: 'px-rip', runs: ripples },
  ],
}
