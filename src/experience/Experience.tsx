import { Component, Fragment, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import essay from '../../ESSAY.md?raw'
import { cover, chapters, readScene } from './chapters'
import type { ChapterId, SceneId } from './chapters'

const World = lazy(() => import('./world/World'))
const reducedMotion = '(prefers-reduced-motion: reduce)'
const essayBlocks = essay.trim().split(/\r?\n\s*\r?\n/)

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg className="arrow" viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      <path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M3 12h17m-7-7 7 7-7 7'} stroke="currentColor" strokeWidth="1.45" />
    </svg>
  )
}

function Aperture() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" fill="none" aria-hidden="true">
      <path d="M1 13V1h12m14 0h12v12m0 14v12H27m-14 0H1V27" stroke="currentColor" />
      <path d="M20 14v12m-6-6h12" stroke="currentColor" />
    </svg>
  )
}

class WorldBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFailure()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function EssayDialog({ dialog, onClose }: {
  dialog: React.RefObject<HTMLDialogElement | null>
  onClose: () => void
}) {
  return (
    <dialog className="essay-dialog" ref={dialog} onClose={onClose} aria-labelledby="essay-title">
      <div className="essay-dialog__bar">
        <span>The source text</span>
        <form method="dialog"><button autoFocus className="quiet-button">Close <span aria-hidden="true">×</span></button></form>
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

export function Experience() {
  const [scene, setScene] = useState<SceneId>(() => readScene() ?? 'home')
  const [visited, setVisited] = useState<ReadonlySet<ChapterId>>(() => new Set())
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null)
  const [systemMotion, setSystemMotion] = useState(() => !window.matchMedia(reducedMotion).matches)
  const [visible, setVisible] = useState(() => !document.hidden)
  const [reading, setReading] = useState(false)
  const [decodedStill, setDecodedStill] = useState<string | null>(null)
  const [worldReady, setWorldReady] = useState(false)
  const [worldFailed, setWorldFailed] = useState(false)
  const focusOnEntry = useRef(false)
  const frame = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const essayDialog = useRef<HTMLDialogElement>(null)
  const motion = motionOverride ?? systemMotion
  const index = chapters.findIndex((chapter) => chapter.id === scene)
  const chapter = chapters[index]
  const complete = chapter ? visited.has(chapter.id) : false
  const next = chapters[index + 1]
  const liveWorld = Boolean(chapter && worldReady && !worldFailed)
  const still = chapter?.still ?? cover
  const outcomeStill = chapter && chapter.after !== still ? chapter.after : null

  useEffect(() => {
    const media = window.matchMedia(reducedMotion)
    const syncMotion = () => setSystemMotion(!media.matches)
    const syncVisibility = () => setVisible(!document.hidden)
    const syncScene = () => {
      const destination = readScene()
      if (destination) {
        if (destination === 'home') setWorldReady(false)
        setScene(destination)
      }
    }
    media.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncVisibility)
    window.addEventListener('hashchange', syncScene)
    return () => {
      media.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncVisibility)
      window.removeEventListener('hashchange', syncScene)
    }
  }, [])

  useLayoutEffect(() => {
    if (focusOnEntry.current) {
      title.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
      focusOnEntry.current = false
    }
    if (!motion) return
    const context = gsap.context(() => {
      gsap.fromTo('[data-enter]', { opacity: 0, y: 10 }, {
        opacity: 1, y: 0, duration: 0.52, stagger: 0.065, ease: 'power2.out', clearProps: 'opacity,transform',
      })
      if (scene !== 'home' && liveWorld) {
        gsap.fromTo('.view-shutter', { opacity: 0.88 }, { opacity: 0, duration: 0.68, ease: 'power2.out' })
      }
    }, frame)
    return () => context.revert()
    // Scene entries have their own timing. Toggling motion must not replay them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene])

  function goTo(event: React.MouseEvent<HTMLAnchorElement>, destination: SceneId) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    if (destination === 'home') {
      setVisited(new Set())
      setWorldReady(false)
    }
    if (scene !== destination) {
      window.history.pushState(null, '', destination === 'home' ? window.location.pathname + window.location.search : '#' + destination)
      focusOnEntry.current = true
      setScene(destination)
    } else {
      title.current?.focus({ preventScroll: true })
    }
  }

  function openEssay() {
    const dialog = essayDialog.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      setReading(true)
      const article = dialog.querySelector('article')
      if (article) article.scrollTop = 0
    }
  }

  function interact(chapterId: ChapterId) {
    setVisited((current) => new Set([...current, chapterId]))
    title.current?.focus({ preventScroll: true })
  }

  return (
    <div className="field-guide" data-motion={motion ? 'on' : 'off'}>
      <a className="skip-link" href="#story">Skip to the story</a>
      <header className="field-header">
        <a className="imprint" href="#home" title="Return to the introduction" onClick={(event) => goTo(event, 'home')}>
          <svg viewBox="0 0 40 40" width="40" height="40" fill="none" aria-hidden="true">
            <path d="M20 34c0-11 4-18 15-24-2 12-7 17-15 17M20 28C19 16 14 11 5 10c0 10 6 16 15 16M20 21l-8-6m9 8 8-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="round" />
            <path d="M2 37h36" stroke="currentColor" />
          </svg>
          <span>WALL·E <small>An interactive essay</small></span>
        </a>
        <div className="field-tools">
          <button className="quiet-button motion-button" aria-pressed={motion} onClick={() => setMotionOverride(!motion)}>
            <span className="motion-indicator" aria-hidden="true" />
            Motion <span className="motion-value">{motion ? 'on' : 'off'}</span>
          </button>
          <button className="quiet-button essay-button" onClick={openEssay}>Read essay</button>
          <a className="quiet-button deck-link" href="./slide/">Slide deck <Arrow diagonal /></a>
        </div>
      </header>

      <main
        id="story"
        ref={frame}
        className={`viewfinder ${chapter ? 'viewfinder--chapter' : 'viewfinder--cover'}`}
        data-scene={scene}
        tabIndex={-1}
        aria-labelledby="scene-title"
      >
        <div className="view-media" aria-hidden="true">
          <img className="view-still" key={still} src={still} alt="" fetchPriority="high" draggable={false} />
          {outcomeStill && (
            <img
              className="view-still view-still--outcome"
              data-visible={complete && decodedStill === outcomeStill}
              key={outcomeStill}
              src={outcomeStill}
              fetchPriority="low"
              alt=""
              draggable={false}
              onLoad={() => setDecodedStill(outcomeStill)}
            />
          )}
          {chapter && !worldFailed && (
            <WorldBoundary onFailure={() => setWorldFailed(true)}>
              <Suspense fallback={null}>
                <div className={`world-layer${liveWorld ? ' world-layer--ready' : ''}`}>
                  <World chapter={chapter.id} complete={complete} motion={motion} visible={visible && !reading} onReady={setWorldReady} />
                </div>
              </Suspense>
            </WorldBoundary>
          )}
          <div className="view-shutter" />
        </div>
        <div className="view-shade" aria-hidden="true" />
        <div className="view-marks" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="view-caption">
          <span className="view-signal" aria-hidden="true" />
          {chapter?.location ?? 'Earth · Before the return'}
        </div>

        {chapter ? (
          <>
            {liveWorld && <span className="scene-look" aria-hidden="true">Drag to look <span>↔</span></span>}
            <div className="scene-copy" key={chapter.id}>
              <p className="scene-index" data-enter>{String(index + 1).padStart(2, '0')} <span>/</span> {chapter.name}</p>
              <h1 id="scene-title" ref={title} tabIndex={-1} data-enter>{chapter.title}</h1>
              <p className="scene-description" data-enter>{chapter.intro}</p>
              <p className="scene-result" role="status">{complete ? chapter.result : null}</p>
              <div className="scene-actions" data-enter>
                {!complete ? (
                  <button className="action-button" onClick={() => interact(chapter.id)}>{chapter.action}<Arrow /></button>
                ) : next ? (
                  <a className="action-button" href={`#${next.id}`} onClick={(event) => goTo(event, next.id)}>Continue to {next.name.toLowerCase()}<Arrow /></a>
                ) : (
                  <button className="action-button" onClick={openEssay}>Read the essay<Arrow /></button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="specimen-mark"><Aperture /><span>Seedling</span></div>
            <div className="cover-copy">
              <p className="cover-credit" data-enter>On Andrew Stanton’s WALL·E</p>
              <h1 id="scene-title" ref={title} tabIndex={-1} data-enter>More Than<br />Survival</h1>
              <p className="cover-description" data-enter>A seedling survives on an abandoned Earth. What it needs to grow is what humanity has forgotten.</p>
              <div data-enter><a className="action-button" href="#ruins" onClick={(event) => goTo(event, 'ruins')}>Enter the ruins<Arrow /></a></div>
            </div>
          </>
        )}
      </main>

      <nav className="chapter-rail" aria-label="Chapters">
        {chapters.map((entry, position) => (
          <a
            className="chapter-link"
            aria-current={scene === entry.id ? 'step' : undefined}
            href={`#${entry.id}`}
            key={entry.id}
            onClick={(event) => goTo(event, entry.id)}
          >
            <span className="chapter-number">{String(position + 1).padStart(2, '0')}</span>
            <span>{entry.name}</span>
            <span
              className="chapter-progress"
              role="img"
              aria-hidden={!visited.has(entry.id)}
              aria-label={visited.has(entry.id) ? 'complete' : undefined}
            />
          </a>
        ))}
      </nav>
      <EssayDialog dialog={essayDialog} onClose={() => setReading(false)} />
    </div>
  )
}
