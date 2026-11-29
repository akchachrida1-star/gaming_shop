import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useCategoryTree } from '../../categories/hooks/useCategories'
import { cn } from '../../../lib/utils'
import consoleImage from "../../../assets/images/consoles.png"
import videoGames from "../../../assets/images/videogames.png"
import pccomponents from "../../../assets/images/pcComponents.png"
import gamingPc from "../../../assets/images/gamingPC.png"
interface SlideConfig {
  /** Name of the TOP-LEVEL category it links to (matched ignoring case). */
  category: string
  title: string
  text: string
  cta: string
  /** Background photo. PLACEHOLDER (random photo per seed): replace with your own, either a full URL
   *  or a file you put in frontend/public/, e.g. '/slides/video-games.jpg'. */
  image: string
  /** Shown behind the photo while it loads, or if it fails (white text stays readable on it). */
  background: string
  icon: ReactNode
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-40 w-40 text-white/20 sm:h-56 sm:w-56"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const SLIDES: SlideConfig[] = [
  {
    category: 'Video Games',
    image: videoGames,
    title: 'Video games',
    text: 'The latest releases for PlayStation, Xbox, Nintendo and PC.',
    cta: 'Shop video games',
    background: 'from-primary to-primary-hover',
    icon: (
      <Icon>
        <path d="M7 6h10a4 4 0 0 1 4 4v3a4 4 0 0 1-7 2.6L13 14h-2l-1 1.6A4 4 0 0 1 3 13v-3a4 4 0 0 1 4-4z" />
        <path d="M6.5 10h3M8 8.5v3" />
        <circle cx="15" cy="9.5" r=".7" />
        <circle cx="17.2" cy="11.5" r=".7" />
      </Icon>
    ),
  },
  {
    category: 'Consoles',
    image: consoleImage,
    title: 'Consoles',
    text: 'PlayStation, Xbox and Nintendo, plus controllers and accessories.',
    cta: 'Shop consoles',
    background: 'from-text-primary to-primary-hover',
    icon: (
      <Icon>
        <rect x="3" y="9" width="18" height="7" rx="2" />
        <path d="M6.5 12.5h4" />
        <circle cx="16" cy="12.5" r="1" />
        <path d="M8 16v2M16 16v2" />
      </Icon>
    ),
  },
  {
    category: 'Computers',
    image: gamingPc,
    title: 'Gaming PCs & laptops',
    text: 'Ready-to-play machines and workstations for every budget.',
    cta: 'Shop computers',
    background: 'from-primary-hover to-text-primary',
    icon: (
      <Icon>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </Icon>
    ),
  },
  {
    category: 'Components',
    image: pccomponents,
    title: 'PC components',
    text: 'Graphics cards, processors, RAM and storage to build or upgrade.',
    cta: 'Shop components',
    background: 'from-primary to-text-primary',
    icon: (
      <Icon>
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
        <path d="M9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4" />
      </Icon>
    ),
  },
]

const AUTOPLAY_MS = 6000

/**
 * Home page carousel: four categories, each slide links to /products?category_id=<id>.
 * Accessibility: previous/next buttons, dots, arrow keys, a pause button, no autoplay
 * for people who asked their system for reduced motion, and it pauses on hover/focus.
 */
export function CategorySlideshow() {
  const { data: tree = [] } = useCategoryTree()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [paused, setPaused] = useState(false) // hover or keyboard focus inside

  useEffect(() => {
    if (!playing || paused) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [playing, paused, index]) // `index`: a manual change restarts the countdown

  const go = (next: number) => setIndex((next + SLIDES.length) % SLIDES.length)

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowLeft') go(index - 1)
    if (event.key === 'ArrowRight') go(index + 1)
  }

  function target(category: string): string {
    const found = tree.find((node) => node.name.toLowerCase() === category.toLowerCase())
    return found ? `/products?category_id=${found.id}` : '/products'
  }

  const controlClass =
    'flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-text-primary shadow-card transition-colors hover:bg-surface'

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Shop by category"
      className="relative overflow-hidden rounded-card shadow-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={handleKeyDown}
    >
      {/* every slide sits in the same grid cell: the tallest one sets the height */}
      <div className="grid" aria-live={playing && !paused ? 'off' : 'polite'}>
        {SLIDES.map((slide, i) => {
          const active = i === index
          return (
            <div
              key={slide.category}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}: ${slide.title}`}
              inert={!active}
              className={cn(
                'col-start-1 row-start-1 transition-opacity duration-500 motion-reduce:transition-none',
                active ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <Link
                to={target(slide.category)}
                className={cn(
                  'relative flex h-full min-h-[19rem] items-center justify-between gap-6 overflow-hidden bg-gradient-to-br px-6 py-14 text-white sm:min-h-[23rem] sm:px-14',
                  slide.background,
                )}
              >
                <img
                  src={slide.image}
                  alt=""
                  loading={i === 0 ? 'eager' : 'lazy'}
                  // a broken link just leaves the gradient behind it
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                  }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {/* dark veil on the text side: keeps the white text readable on ANY photo */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-text-primary/85 via-text-primary/60 to-text-primary/25"
                />
                <div className="relative max-w-md">
                  <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{slide.title}</h2>
                  <p className="mt-3 text-base text-white sm:text-lg">{slide.text}</p>
                  <span className="mt-6 inline-flex items-center rounded-lg bg-surface px-6 py-3 text-base font-semibold text-primary-hover">
                    {slide.cta} →
                  </span>
                </div>
                <div className="relative hidden shrink-0 sm:block">{slide.icon}</div>
              </Link>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        aria-label="Previous slide"
        onClick={() => go(index - 1)}
        className={cn(controlClass, 'absolute left-3 top-1/2 -translate-y-1/2')}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="m15 5-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Next slide"
        onClick={() => go(index + 1)}
        className={cn(controlClass, 'absolute right-3 top-1/2 -translate-y-1/2')}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </button>

      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
        <div className="flex items-center gap-2">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.category}
              type="button"
              aria-label={`Go to slide ${i + 1}: ${slide.title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
              className={cn(
                'h-2.5 rounded-full bg-surface transition-all',
                i === index ? 'w-7' : 'w-2.5 opacity-60 hover:opacity-100',
              )}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          onClick={() => setPlaying((value) => !value)}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 text-text-primary"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
          </svg>
        </button>
      </div>
    </section>
  )
}