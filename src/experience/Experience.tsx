import { Component, Fragment, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, RefObject } from 'react'
import gsap from 'gsap'
import essay from '../../ESSAY.md?raw'
import { cover, passages } from './chapters'

const World = lazy(() => import('./world/World'))
const reducedMotion = '(prefers-reduced-motion: reduce)'
const essayBlocks = essay.trim().split(/\r?\n\s*\r?\n/)

function Arrow({ direction = 'right' }: { direction?: 'right' | 'down' | 'up' | 'diagonal' }) {
  const diagonal = direction === 'diagonal'
  return (
    <svg className={`arrow arrow--${direction}`} viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      <path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M3 12h17m-7-7 7 7-7 7'} stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function Sprout() {
  return (
    <svg viewBox="0 0 36 36" width="36" height="36" fill="none" aria-hidden="true">
      <path d="M18 33c0-10 4-17 13-22-1 10-6 15-13 15M18 27C17 17 12 11 5 10c0 9 5 15 13 15M17 20l-6-5m9 8 6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

class WorldBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

function EssayDialog({ dialog, onClose }: { dialog: RefObject<HTMLDialogElement | null>; onClose: () => void }) {
  return (
    <dialog className="essay-dialog" ref={dialog} onClose={onClose} aria-labelledby="essay-title">
      <div className="essay-dialog__bar">
        <span>The source text</span>
        <form method="dialog"><button className="utility-link">Close <span aria-hidden="true">×</span></button></form>
      </div>
      <article tabIndex={0} className="essay-text">
        {essayBlocks.map((block, index) => {
          const text = block.replace(/^## /, '').split('*').map((part, i) => i % 2
            ? <em key={i}>{part}</em>
            : <Fragment key={i}>{part}</Fragment>)
          if (index === 0) return <h2 id="essay-title" key={block}>{text}</h2>
          if (block.startsWith('## ')) return <h3 key={block}>{text}</h3>
          return <p key={block}>{text}</p>
        })}
      </article>
    </dialog>
  )
}

function Experiment({ label, value, setValue, result, low, high }: {
  label: string
  value: number
  setValue: (next: number) => void
  result: string
  low: string
  high: string
}) {
  return (
    <div className="experiment">
      <label>
        <span className="experiment__heading">{label}</span>
        <input type="range" min="0" max="100" value={Math.round(value * 100)}
          style={{ '--level': `${value * 100}%` } as CSSProperties}
          aria-valuetext={`${Math.round(value * 100)}%, ${result}`}
          onChange={(event) => setValue(event.currentTarget.valueAsNumber / 100)} />
      </label>
      <div className="experiment__limits" aria-hidden="true"><span>{low}</span><span>{high}</span></div>
      <p className="experiment__result">{result}</p>
    </div>
  )
}

export function Experience() {
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null)
  const [systemMotion, setSystemMotion] = useState(() => !window.matchMedia(reducedMotion).matches)
  const [index, setIndex] = useState(0)
  const [inJourney, setInJourney] = useState(false)
  const [loadWorld, setLoadWorld] = useState(false)
  const [worldReady, setWorldReady] = useState(false)
  const [worldFailed, setWorldFailed] = useState(false)
  const [reading, setReading] = useState(false)
  const [water, setWater] = useState(0.28)
  const [aperture, setAperture] = useState(0.15)
  const motion = motionOverride ?? systemMotion
  const hero = useRef<HTMLElement>(null)
  const journey = useRef<HTMLDivElement>(null)
  const scrollProgress = useRef(0)
  const refreshWorld = useRef<(() => void) | null>(null)
  const essayDialog = useRef<HTMLDialogElement>(null)
  const passage = passages[index]
  const rootResult = water < .25 ? 'Only the first roots can reach moisture.' : water < .65 ? 'Small roots begin to branch.' : 'New tips reach deeper into the soil.'
  const shelterResult = aperture < .25 ? 'The plant is enclosed.' : aperture < .65 ? 'Light reaches through the opening.' : 'The leaves have room to spread.'

  useEffect(() => {
    const media = window.matchMedia(reducedMotion)
    const sync = () => setSystemMotion(!media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useLayoutEffect(() => {
    const fragment = window.location.hash.slice(1)
    if (passages.some(({ id }) => id === fragment)) {
      document.getElementById(fragment)?.scrollIntoView()
    }
    if (!motion || window.scrollY > 120 || fragment) return
    const context = gsap.context(() => {
      gsap.from('[data-intro]', { opacity: 0, y: 14, duration: .65, delay: .12, stagger: .08, ease: 'power2.out' })
    }, hero)
    return () => context.revert()
    // The title enters once. Motion changes are handled by the scroll scene separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const host = journey.current!
    const sections = [...host.querySelectorAll<HTMLElement>('.passage')]
    const listener = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLoadWorld(true)
        listener.disconnect()
      }
    }, { rootMargin: '560px 0px' })
    listener.observe(host)

    let frame = 0
    let offsets: { top: number; height: number }[] = []
    let hostTop = 0
    let hostHeight = 0
    let viewHeight = 0

    function update() {
      frame = 0
      const y = window.scrollY
      let active = 0
      for (let i = 1; i < offsets.length; i++) {
        if (y + viewHeight * .24 >= offsets[i].top) active = i
      }
      const { top, height } = offsets[active]
      const local = Math.max(0, Math.min(1, (y - top + viewHeight * .24) / height))
      const animationEnd = active === sections.length - 1 ? Math.max(.35, 1 - .76 * viewHeight / height) : 1
      scrollProgress.current = Math.min(1, local / animationEnd)
      const fadeAtStart = active > 0 ? 1 - Math.min(1, local / .075) : 0
      const fadeAtEnd = active < sections.length - 1 ? Math.max(0, (local - .94) / .06) : 0
      host.style.setProperty('--cut', String(.84 * Math.max(fadeAtStart, fadeAtEnd)))
      host.style.setProperty('--journey-progress', String(Math.max(0, Math.min(1, (y - hostTop) / Math.max(1, hostHeight - viewHeight)))))
      setIndex(active)
      setInJourney(y + viewHeight > hostTop && y < hostTop + hostHeight)
      refreshWorld.current?.()
    }

    function measure() {
      const y = window.scrollY
      hostTop = host.getBoundingClientRect().top + y
      hostHeight = host.offsetHeight
      viewHeight = window.innerHeight
      offsets = sections.map((section) => ({ top: section.getBoundingClientRect().top + y, height: section.offsetHeight }))
      schedule()
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    measure()
    const size = new ResizeObserver(measure)
    size.observe(host)
    if (hero.current) size.observe(hero.current)
    sections.forEach((section) => size.observe(section))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure, { passive: true })
    window.addEventListener('pageshow', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      window.removeEventListener('pageshow', measure)
      size.disconnect()
      listener.disconnect()
    }
  }, [])

  function openEssay() {
    const dialog = essayDialog.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      setReading(true)
      const article = dialog.querySelector('article')
      if (article) article.scrollTop = 0
    }
  }

  return (
    <div id="top" className="experience" data-motion={motion ? 'on' : 'off'}>
      <a className="skip-link" href="#main">Skip to the story</a>
      <header className="site-header">
        <a className="site-identity" href="#top"><Sprout /><span>WALL·E</span></a>
        <nav className="site-utilities" aria-label="Site controls">
          <button className="utility-link motion-toggle" aria-pressed={motion} onClick={() => setMotionOverride(!motion)}>
            <i aria-hidden="true" /> Motion {motion ? 'on' : 'off'}
          </button>
          <button className="utility-link" onClick={openEssay}>Read essay</button>
          <a className="utility-link" href="./slide/">Slide deck <Arrow direction="diagonal" /></a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" ref={hero} aria-labelledby="essay-name">
          <img src={cover} alt="" className="hero__photo" fetchPriority="high" draggable={false} />
          <div className="hero__shade" aria-hidden="true" />
          <div className="hero__content">
            <p className="label hero__label" data-intro><span /> An interactive essay on WALL·E</p>
            <h1 id="essay-name" data-intro>More than<br /><em>survival.</em></h1>
            <p className="hero__summary" data-intro>In a world built to keep people alive, a plant shows them what it means to grow.</p>
          </div>
          <a className="scroll-link" href="#surface" data-intro>
            <span className="scroll-link__icon"><Arrow direction="down" /></span>
            <span>Scroll to explore</span>
          </a>
        </section>

        <div className="journey" ref={journey} data-passage={passage.id}>
          <div className="journey__visual" aria-hidden="true">
            <div className="journey__stills">
              {passages.map(({ id, still }) => (
                <img src={still} alt="" key={id} loading="lazy" data-active={id === passage.id} draggable={false} />
              ))}
            </div>
            {loadWorld && !worldFailed && (
              <WorldBoundary onFailure={() => setWorldFailed(true)}>
                <Suspense fallback={null}>
                  <div className="journey__world" data-ready={worldReady}>
                    <World passage={passage.id} scrollProgress={scrollProgress} redraw={refreshWorld} motion={motion}
                      active={inJourney && !reading} water={water} aperture={aperture} onReady={setWorldReady} />
                  </div>
                </Suspense>
              </WorldBoundary>
            )}
            <div className="journey__shade" />
            <div className="journey__veil" />
            <div className="journey__gauge">
              <span className="journey__track"><i /></span>
            </div>
          </div>

          <div className="journey__body">
            {passages.map(({ id, label, title, text }) => (
              <section className={`passage passage--${id}`} id={id} key={id} aria-labelledby={`title-${id}`}>
                <div className="passage__copy">
                  <p className="label passage__label">{label}</p>
                  <h2 id={`title-${id}`}>{title}</h2>
                  <p className="passage__text">{text}</p>
                  {id === 'roots' && <Experiment label="Water in the soil" value={water} setValue={setWater} result={rootResult} low="Dry" high="Moist" />}
                  {id === 'shelter' && <Experiment label="Shelter opening" value={aperture} setValue={setAperture} result={shelterResult} low="Closed" high="Open" />}
                </div>
              </section>
            ))}
          </div>
        </div>

        <section className="coda" aria-labelledby="coda-title">
          <div className="coda__content">
            <p className="label"><Sprout /> After the return</p>
            <h2 id="coda-title">What are we willing <em>to nurture?</em></h2>
            <button className="essay-link" onClick={openEssay}>Read the full essay <Arrow /></button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>More Than Survival <span className="footer-dot">·</span> On Andrew Stanton’s WALL·E</span>
        <a className="utility-link" href="#top">Back to top <Arrow direction="up" /></a>
      </footer>
      <EssayDialog dialog={essayDialog} onClose={() => setReading(false)} />
    </div>
  )
}
