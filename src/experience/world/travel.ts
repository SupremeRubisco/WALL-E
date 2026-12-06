import type { RefObject } from 'react'

export type ShotPosition = { index: number; progress: number; cover: number }
export type ExperimentValue = { value: number; fromPointer: boolean }

export type Playback = {
  position: RefObject<ShotPosition>
  index: number
  motion: boolean
}

export function clampUnit(value: number) {
  return Math.max(0, Math.min(1, value))
}

export function ramp(start: number, end: number, value: number) {
  const t = clampUnit((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export function sampleJourney(y: number, viewHeight: number, sections: { top: number; height: number }[]): ShotPosition {
  const sightline = y + viewHeight * .42
  let current = 0
  for (let i = 1; i < sections.length && sections[i].top <= sightline; i++) current = i
  const { top, height } = sections[current]
  const next = sections[current + 1]
  const distanceIn = sightline - top
  const distanceOut = next ? next.top - sightline : Infinity
  // Complete the last shot while the canvas is still pinned so the tree has time to read.
  const travelDistance = next ? height : Math.max(height * .48, height - viewHeight * .64)
  const incoming = current === 0 ? 0 : 1 - ramp(.008, .095, distanceIn / viewHeight)
  const outgoing = 1 - ramp(.008, .082, distanceOut / viewHeight)
  return { index: current, progress: clampUnit(distanceIn / travelDistance), cover: Math.max(incoming, outgoing) }
}

export function travel({ index, position, motion }: Playback, still: number) {
  if (!motion) return still
  const current = position.current
  // A scroll update can arrive before React replaces the outgoing scene.
  if (current.index !== index) return current.index > index ? 1 : 0
  return current.progress
}
