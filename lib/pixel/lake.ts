import type { Run } from './scene'
import type { Still } from './still'

const clouds: Run[] = [
  [178, 6, 10, '#ffffff'], [175, 7, 18, '#ffffff'], [173, 8, 24, '#ffffff'], [172, 9, 27, '#ffffff'],
  [16, 10, 10, '#ffffff'], [174, 10, 2, '#ffffff'], [176, 10, 20, '#eef4fc'], [13, 11, 18, '#ffffff'],
  [11, 12, 24, '#ffffff'], [10, 13, 27, '#ffffff'], [12, 14, 2, '#ffffff'], [14, 14, 20, '#eef4fc'],
]

const ripples: Run[] = [
  [182, 62, 8, '#8fb6e4'], [8, 63, 3, '#8fb6e4'], [23, 64, 8, '#8fb6e4'], [188, 64, 4, '#8fb6e4'],
  [53, 65, 8, '#8fb6e4'], [7, 66, 3, '#8fb6e4'], [82, 66, 3, '#8fb6e4'], [123, 66, 6, '#8fb6e4'],
  [19, 67, 4, '#8fb6e4'], [12, 68, 3, '#8fb6e4'], [194, 69, 4, '#8fb6e4'], [199, 71, 3, '#8fb6e4'],
  [11, 73, 6, '#8fb6e4'], [161, 73, 3, '#8fb6e4'], [9, 74, 4, '#8fb6e4'], [18, 74, 6, '#8fb6e4'],
  [36, 74, 4, '#8fb6e4'], [175, 74, 4, '#8fb6e4'], [185, 74, 4, '#8fb6e4'], [5, 75, 4, '#8fb6e4'],
  [5, 76, 3, '#8fb6e4'], [32, 76, 8, '#8fb6e4'], [0, 79, 6, '#8fb6e4'], [17, 79, 8, '#8fb6e4'],
  [2, 85, 6, '#8fb6e4'], [23, 85, 4, '#8fb6e4'], [19, 90, 6, '#8fb6e4'], [15, 91, 8, '#8fb6e4'],
  [99, 91, 8, '#8fb6e4'], [115, 91, 8, '#8fb6e4'], [159, 91, 4, '#8fb6e4'], [21, 92, 3, '#8fb6e4'],
  [115, 92, 6, '#8fb6e4'], [150, 92, 4, '#8fb6e4'], [107, 93, 6, '#8fb6e4'], [127, 93, 6, '#8fb6e4'],
  [9, 94, 6, '#8fb6e4'], [205, 94, 8, '#8fb6e4'], [94, 95, 4, '#8fb6e4'], [138, 95, 4, '#8fb6e4'],
  [160, 95, 8, '#8fb6e4'],
]

/** "Cakes by a lake": three cakes, small to tall, on a table by the water, each with a tag. For cakes made to order. */
export const LAKE: Still = {
  src: '/pixel/lake.png',
  label: 'Pixel scene: three cakes, small to tall, on a table beside a lake, each with a price tag',
  layers: [
    { cls: 'px-cloud', runs: clouds },
    { cls: 'px-rip', runs: ripples },
  ],
}
