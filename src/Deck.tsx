import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { slides } from './slides'

const stageWidth = 1920
const stageHeight = 1080
const lastSlide = slides.length - 1

function clampSlide(index: number) {
  return Math.min(lastSlide, Math.max(0, index))
}

export function Deck() {
  const [index, setIndex] = useState(0)
  const viewport = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)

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
          if (!event.repeat) setIndex((current) => clampSlide(current + 1))
          break
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          event.preventDefault()
          if (!event.repeat) setIndex((current) => clampSlide(current - 1))
          break
        case 'Home':
          event.preventDefault()
          setIndex(0)
          break
        case 'End':
          event.preventDefault()
          setIndex(lastSlide)
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useLayoutEffect(() => {
    const slide = stage.current?.querySelector('.slide.active')
    if (!slide) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(slide.querySelector('.slide-content'), {
        opacity: 0.78,
        y: 6,
        duration: 0.24,
        ease: 'power2.out',
      })

      // Save camera movement for the opening and the return to Earth.
      const image = slide.querySelector('.scene img')
      if (image && slide.matches('.cover, .return, .closing')) {
        gsap.from(image, { scale: 1.025, duration: 0.9, ease: 'power2.out' })
      }
    })
    return () => motion.revert()
  }, [index])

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
          setIndex((current) => clampSlide(current + (x < 0 ? 1 : -1)))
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
            className={`slide ${slide.layout}${position === index ? ' active' : ''}`}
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
            <div className="frame" aria-hidden="true" />
            <header className="frame-top">
              <span className="chapter">{slide.chapter}</span>
              <span>{slide.label}</span>
            </header>
            <div className="slide-content">{slide.content}</div>
            <footer className="frame-bottom" aria-hidden="true">
              {position === 0 && (
                <span className="nav-hint">
                  <span className="key-hint">← → <span>Change slide</span></span>
                  <span className="swipe-hint">Swipe to change slide</span>
                </span>
              )}
              <span>{String(position + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            </footer>
          </section>
        ))}
      </div>
    </main>
  )
}
