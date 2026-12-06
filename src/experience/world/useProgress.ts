import { useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'

export function useProgress(complete: boolean, motion: boolean, duration: number, update: (progress: number) => void, delay = 0) {
  const invalidate = useThree((state) => state.invalidate)
  const progress = useRef({ value: Number(complete) })
  const apply = useRef(update)

  useLayoutEffect(() => {
    apply.current = update
  }, [update])

  useLayoutEffect(() => {
    const destination = Number(complete)
    const state = progress.current
    const draw = () => {
      apply.current(state.value)
      invalidate()
    }
    draw()
    if (motion && state.value !== destination) {
      const animation = gsap.to(state, {
        value: destination, duration, delay, ease: 'power2.inOut', onUpdate: draw,
      })
      return () => { animation.kill() }
    }
    state.value = destination
    draw()
  }, [complete, motion, duration, delay, invalidate])
}
