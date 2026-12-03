import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { slides } from './slides'

const stageWidth = 1920
const stageHeight = 1080
const lastSlide = slides.length - 1

function clampSlide(index: number) {
  return Math.min(lastSlide, Math.max(0, index))
}

export function Deck() {
  const [{ index, previous }, setNavigation] = useState({
    index: 0,
    previous: null as number | null,
  })
  const viewport = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)

  const goTo = useCallback((destination: (current: number) => number) => {
    setNavigation((current) => {
      const next = clampSlide(destination(current.index))
      return next === current.index ? current : { index: next, previous: current.index }
    })
  }, [])

  useLayoutEffect(() => {
    const viewportElement = viewport.current!
    const stageElement = stage.current!

    function fitStage() {
      const { clientWidth: width, clientHeight: height } = viewportElement
      const scale = Math.min(width / stageWidth, height / stageHeight)
      const left = (width - stageWidth * scale) / 2
      const top = (height - stageHeight * scale) / 2
      stageElement.style.transform = `translate(${left}px, ${top}px) scale(${scale})`
    }

    fitStage()
    const observer = new ResizeObserver(fitStage)
    observer.observe(viewportElement)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          event.preventDefault()
          if (!event.repeat) goTo((current) => current + 1)
          break
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          event.preventDefault()
          if (!event.repeat) goTo((current) => current - 1)
          break
        case 'Home':
          event.preventDefault()
          goTo(() => 0)
          break
        case 'End':
          event.preventDefault()
          goTo(() => lastSlide)
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo])

  useLayoutEffect(() => {
    const slide = stage.current?.querySelector('.slide.active')
    if (!slide) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const outgoing = stage.current?.querySelector('.slide.departing')
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } })
      if (outgoing) {
        // Dissolve the pictures together, but sequence the type so it never doubles.
        const textLayers = '.frame-top, .slide-content, .frame-bottom'
        gsap.set(outgoing, { autoAlpha: 1 })
        timeline
          .to(outgoing.querySelectorAll(textLayers), { opacity: 0, duration: 0.1 }, 0)
          .from(slide, { opacity: 0, duration: 0.38 }, 0)
          .from(slide.querySelectorAll(textLayers), { opacity: 0, duration: 0.22 }, 0.1)
          .set(outgoing, { autoAlpha: 0 }, 0.38)
      }

      const image = slide.querySelector('.scene img')
      if (image && slide.matches('.cover, .relationship, .tree, .closing')) {
        timeline.from(image, { scale: 1.055, duration: 1.65, ease: 'sine.out' }, 0)
      }
      if (slide.matches('.evidence')) {
        timeline.from(slide.querySelector('.scene'), {
          clipPath: 'inset(0 0 92% 0)',
          duration: 0.75,
        }, 0.08)
      }
      if (slide.matches('.captain')) {
        timeline.from(slide.querySelector('h2 em'), {
          opacity: 0.45,
          y: 15,
          duration: 0.55,
        }, 0.16)
      }
      if (slide.matches('.return')) {
        timeline.fromTo(slide.querySelector('.detector-light'),
          { opacity: 0.75, scale: 0.55 },
          { opacity: 0, scale: 1.25, duration: 0.95 },
          0.12,
        )
      }
    })
    return () => motion.revert()
  }, [index, previous])

  return (
    <main
      ref={viewport}
      className="deck-viewport"
      aria-label="More Than Survival, a visual essay on WALL-E"
      aria-describedby="navigation-instructions"
      onTouchStart={(event) => {
        swipeStart.current = event.touches.length === 1
          ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
          : null
      }}
      onTouchEnd={(event) => {
        const start = swipeStart.current
        swipeStart.current = null
        const touch = event.changedTouches[0]
        if (!start || !touch) return

        const x = touch.clientX - start.x
        const y = touch.clientY - start.y
        if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) {
          goTo((current) => current + (x < 0 ? 1 : -1))
        }
      }}
      onTouchCancel={() => { swipeStart.current = null }}
    >
      <p className="visually-hidden" id="navigation-instructions">
        Use arrow keys or swipe horizontally to change slides. Home and End jump to the first and last slide.
      </p>
      <p className="visually-hidden" role="status" aria-atomic="true">
        Slide {index + 1} of {slides.length}. {slides[index].title}
      </p>
      <div className="deck-stage" ref={stage}>
        {slides.map((slide, position) => (
          <section
            key={slide.title}
            className={`slide ${slide.layout}${position === index ? ' active' : position === previous ? ' departing' : ''}`}
            aria-label={slide.title}
            aria-hidden={position !== index}
          >
            {slide.scene && (
              <>
                <div className="scene">
                  <img src={slide.scene.source} alt={slide.scene.alt} draggable={false} />
                </div>
                <div className="shade" aria-hidden="true" />
              </>
            )}
            {slide.layout === 'return' && <div className="detector-light" aria-hidden="true" />}
            <header className="frame-top">
              <span className="chapter">{slide.chapter}</span>
              <span>{slide.label}</span>
            </header>
            <div className="slide-content">{slide.content}</div>
            <footer className="frame-bottom" aria-hidden="true">
              <span>{String(position + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            </footer>
          </section>
        ))}
      </div>
    </main>
  )
}
