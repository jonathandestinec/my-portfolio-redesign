import type { Run } from './scene'
import type { Still } from './still'

const clouds: Run[] = [
  [118, 8, 10, '#ffffff'], [115, 9, 18, '#ffffff'], [113, 10, 24, '#ffffff'], [112, 11, 27, '#ffffff'],
  [114, 12, 2, '#ffffff'], [116, 12, 20, '#eef4fc'], [166, 20, 10, '#ffffff'],
  [163, 21, 18, '#ffffff'], [161, 22, 24, '#ffffff'], [160, 23, 27, '#ffffff'],
  [162, 24, 2, '#ffffff'], [164, 24, 20, '#eef4fc'],
]

/** "Food for any number": four bowls, small to large, under a canopy, and a scooter ready to go. For kitchens that deliver. */
export const FEAST: Still = {
  src: '/pixel/feast.png',
  label: 'Pixel scene: four bowls of food, small to large, under a striped canopy, each with a tag for how many it feeds, and a delivery scooter beside them',
  layers: [
    { cls: 'px-cloud', runs: clouds },
  ],
}
