import type { Run } from './scene'

/**
 * "A cake on an island": a second pixel scene, in the day palette of
 * lib/pixel/scene, for introductions to bakeries. The still part is a small
 * picture (public/pixel/cake.png, one pixel per cell); only the cells that
 * move are drawn here, over it.
 */
export const CAKE_W = 216
export const CAKE_H = 96
export const CAKE_STILL = '/pixel/cake.png'
export const CAKE_LABEL = 'Pixel scene: a three-tier cake standing on a small island between two palm trees'

const clouds: Run[] = [
  [172, 6, 10, '#ffffff'], [169, 7, 18, '#ffffff'], [16, 8, 10, '#ffffff'], [167, 8, 24, '#ffffff'],
  [13, 9, 18, '#ffffff'], [166, 9, 27, '#ffffff'], [11, 10, 24, '#ffffff'], [168, 10, 2, '#ffffff'],
  [170, 10, 20, '#eef4fc'], [10, 11, 27, '#ffffff'], [12, 12, 2, '#ffffff'], [14, 12, 20, '#eef4fc'],
]

const ripples: Run[] = [
  [182, 56, 8, '#8fb6e4'], [8, 57, 3, '#8fb6e4'], [191, 57, 3, '#8fb6e4'], [15, 58, 4, '#8fb6e4'],
  [188, 58, 4, '#8fb6e4'], [2, 59, 8, '#8fb6e4'], [7, 60, 3, '#8fb6e4'], [19, 61, 4, '#8fb6e4'],
  [36, 61, 3, '#8fb6e4'], [12, 62, 3, '#8fb6e4'], [23, 63, 6, '#8fb6e4'], [34, 64, 8, '#8fb6e4'],
  [10, 65, 4, '#8fb6e4'], [199, 65, 3, '#8fb6e4'], [19, 68, 4, '#8fb6e4'], [5, 69, 4, '#8fb6e4'],
  [34, 71, 3, '#8fb6e4'], [115, 72, 1, '#8fb6e4'], [0, 73, 6, '#8fb6e4'], [60, 73, 3, '#8fb6e4'],
  [120, 73, 5, '#8fb6e4'], [173, 73, 2, '#8fb6e4'], [198, 73, 7, '#8fb6e4'], [45, 74, 6, '#8fb6e4'],
  [22, 75, 6, '#8fb6e4'], [61, 76, 8, '#8fb6e4'], [118, 76, 4, '#8fb6e4'], [149, 76, 4, '#8fb6e4'],
  [172, 76, 8, '#8fb6e4'], [106, 77, 8, '#8fb6e4'], [115, 77, 4, '#8fb6e4'], [203, 77, 6, '#8fb6e4'],
  [121, 78, 6, '#8fb6e4'], [23, 79, 4, '#8fb6e4'], [153, 79, 6, '#8fb6e4'], [54, 80, 4, '#8fb6e4'],
  [75, 80, 3, '#8fb6e4'], [105, 80, 4, '#8fb6e4'], [164, 80, 3, '#8fb6e4'], [175, 80, 8, '#8fb6e4'],
  [61, 81, 6, '#8fb6e4'], [96, 81, 8, '#8fb6e4'], [152, 81, 8, '#8fb6e4'], [3, 82, 3, '#8fb6e4'],
  [54, 82, 8, '#8fb6e4'], [68, 82, 8, '#8fb6e4'], [101, 82, 4, '#8fb6e4'], [162, 83, 4, '#8fb6e4'],
  [19, 84, 11, '#8fb6e4'], [168, 84, 8, '#8fb6e4'], [112, 85, 7, '#8fb6e4'], [159, 85, 4, '#8fb6e4'],
  [199, 85, 6, '#8fb6e4'], [21, 86, 3, '#8fb6e4'], [58, 86, 3, '#8fb6e4'], [115, 86, 6, '#8fb6e4'],
  [150, 86, 4, '#8fb6e4'], [204, 87, 4, '#8fb6e4'], [9, 88, 6, '#8fb6e4'], [47, 88, 8, '#8fb6e4'],
  [114, 88, 5, '#8fb6e4'], [132, 88, 3, '#8fb6e4'], [75, 89, 4, '#8fb6e4'], [138, 89, 4, '#8fb6e4'],
  [160, 89, 8, '#8fb6e4'], [27, 90, 6, '#8fb6e4'], [115, 91, 8, '#8fb6e4'], [174, 91, 4, '#8fb6e4'],
  [189, 91, 4, '#8fb6e4'], [18, 92, 4, '#8fb6e4'], [79, 92, 3, '#8fb6e4'], [135, 92, 4, '#8fb6e4'],
  [140, 92, 6, '#8fb6e4'], [97, 93, 3, '#8fb6e4'], [112, 93, 4, '#8fb6e4'], [188, 93, 8, '#8fb6e4'],
  [61, 94, 3, '#8fb6e4'], [71, 94, 3, '#8fb6e4'], [79, 94, 3, '#8fb6e4'], [100, 94, 3, '#8fb6e4'],
  [107, 94, 8, '#8fb6e4'], [161, 95, 4, '#8fb6e4'], [167, 95, 4, '#8fb6e4'], [197, 95, 10, '#8fb6e4'],
]

export const CAKE_LAYERS: { cls: string; runs: Run[] }[] = [
  { cls: 'px-cloud', runs: clouds },
  { cls: 'px-rip', runs: ripples },
]
