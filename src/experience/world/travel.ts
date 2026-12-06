import gsap from 'gsap'
import type { RefObject } from 'react'

const ease = gsap.parseEase('sine.inOut')

export type Playback = {
  scrollProgress: RefObject<number>
  motion: boolean
}

export function travel({ scrollProgress, motion }: Playback, still: number) {
  return motion ? ease(gsap.utils.clamp(0, 1, scrollProgress.current)) : still
}
