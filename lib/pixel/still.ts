import type { Run } from './scene'

/** Every still scene is drawn at this size, one pixel per cell. */
export const STILL_W = 216
export const STILL_H = 96

/**
 * A pixel scene for introductions, in the day palette of lib/pixel/scene. The
 * part that holds still is a small picture in public/pixel; only the cells that
 * move are drawn over it.
 */
export type Still = { src: string; label: string; layers: { cls: string; runs: Run[] }[] }
