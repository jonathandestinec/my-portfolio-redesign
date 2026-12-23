import type { IntroScene } from '@/lib/proposals/introduction-types'
import { BENCH } from './bench'
import { CAKE } from './cake'
import { CLASS } from './class'
import { FEAST } from './feast'
import { GIFTS } from './gifts'
import { HALL } from './hall'
import { LAKE } from './lake'
import { SHOP } from './shop'
import type { Still } from './still'
import { TABLE } from './table'

/** The drawing behind each scene. The river is drawn live, so it isn't here. */
export const STILLS: Record<Exclude<IntroScene, 'river'>, Still> = {
  cake: CAKE,
  lake: LAKE,
  bench: BENCH,
  shop: SHOP,
  feast: FEAST,
  hall: HALL,
  gifts: GIFTS,
  class: CLASS,
  table: TABLE,
}
