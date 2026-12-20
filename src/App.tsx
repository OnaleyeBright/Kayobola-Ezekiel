import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createBrowserRouter, Link, NavLink, Outlet, RouterProvider, useLocation } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import type { Artwork } from './artwork'
import { db, PortfolioProvider, useArtworkSrc, usePortfolio } from './cms'

const nav = [
  ['Home', '/', 'Kayobola Ezekiel | Brand Identity Designer'],
  ['Work', '/work', 'Selected Work'],
  ['Church Flyers', '/church-flyers', 'Church Flyers'],
  ['Fintech', '/fintech-designs', 'Fintech Designs'],
  ['Health', '/health-flyers', 'Health Flyers'],
  ['Reviews', '/reviews', 'Client Reviews'],
] as const
const cardColors = ['text-primary', 'text-accent', 'text-rose', 'text-lilac']
const shell = 'mx-auto max-w-6xl'
const gutter = 'px-5 sm:px-10'
const section = `${gutter} py-14 sm:py-20`
const label = 'text-xs font-semibold uppercase text-primary'
const cta = 'group inline-flex items-center gap-3 rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lift'
const ease = [.2, .7, .2, 1] as const
const padded = (n: number) => String(n).padStart(2, '0')

function ArtworkImage({ item, className, priority = false, eager = false, width, height }: { item: Artwork; className: string; priority?: boolean; eager?: boolean; width?: number; height?: number }) {
  const [failed, setFailed] = useState('')
  const src = useArtworkSrc(item.src)
  if (src === undefined) return <span className={`${className} grid min-h-20 place-items-center bg-muted text-sm text-muted-foreground`}>Loading artwork…</span>
  return !src || failed === src
    ? <span className={`${className} grid min-h-20 place-items-center bg-muted p-4 text-center text-sm text-muted-foreground`}>Artwork unavailable: {item.alt}</span>
    : <img className={className} src={src} alt={item.alt} width={width} height={height} loading={priority || eager ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} draggable={false} onError={() => setFailed(src)} />
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEntered(true); observer.disconnect() }
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return <motion.div ref={ref} className={className} initial={false} animate={entered && !reduce ? { opacity: [0.55, 1], y: [20, 0] } : undefined} transition={{ duration: .8, delay, ease }}>{children}</motion.div>
}

function Header() {
  const { site } = usePortfolio()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <header className={`sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${scrolled ? 'border-border bg-background/85 backdrop-blur-md' : 'border-transparent'}`}>
    <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 ${gutter} transition-[padding] duration-500 sm:flex-nowrap sm:max-md:px-5 ${scrolled ? 'py-3' : 'py-5'}`}>
      <Link to="/" aria-label="Kayobola Ezekiel, home" className="group order-1 flex min-w-0 items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground ring-1 ring-border transition-transform duration-500 group-hover:-rotate-6">KE</span>
        <span className="hidden whitespace-nowrap text-sm font-semibold sm:inline">Kayobola Ezekiel</span>
      </Link>
      <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Start a project on WhatsApp" className="group order-2 inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-3 py-2 text-xs font-medium text-background transition-[background-color,color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground hover:shadow-lift sm:order-3 sm:px-4">
        <span className="size-2 rounded-full bg-secondary motion-safe:animate-status" />
        <span className="hidden sm:inline">Start a project</span><span className="sm:hidden">Contact</span>
      </a>
      <nav aria-label="Main navigation" className="order-3 -mx-5 flex w-[calc(100%+2.5rem)] min-w-0 items-center gap-5 overflow-x-auto whitespace-nowrap border-t border-border px-5 pt-2.5 [scrollbar-width:none] sm:order-2 sm:mx-0 sm:w-auto sm:gap-3 sm:border-t-0 sm:px-0 sm:pt-0 md:gap-5 lg:gap-7">
        {nav.map(([name, path]) => <NavLink to={path} end={path === '/'} key={path} className={({ isActive }) => `nav-line shrink-0 text-xs font-medium uppercase tracking-wide transition-colors sm:text-sm ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
          {path === '/church-flyers' ? <><span className="sm:hidden">Church</span><span className="hidden sm:inline">{name}</span></> : name}
        </NavLink>)}
      </nav>
    </div>
  </header>
}

function Footer() {
  const { site } = usePortfolio()
  return <footer className={`relative flex flex-col items-start justify-between gap-4 border-t border-border ${gutter} py-8 text-sm text-muted-foreground sm:flex-row sm:items-center`}>
    <span>{site.copyright}</span>
    <div className="flex flex-wrap items-center gap-5">{site.social.map(({ label, url }, i) => <a key={i} className="nav-line transition-colors hover:text-foreground" href={url} target="_blank" rel="noreferrer">{label}</a>)}</div>
  </footer>
}

function Layout() {
  const { projects } = usePortfolio()
  const { pathname, hash } = useLocation()
  const hasTarget = pathname === '/work' && projects.some(p => `#${p.slug}` === hash)
  const main = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const page = nav.find(([, path]) => path === pathname)
    document.title = page ? `${page[2]}${pathname === '/' ? '' : ' | Kayobola Ezekiel'}` : 'Page not found | Kayobola Ezekiel'
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => {
    if (hash && hasTarget) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, hasTarget])
  useEffect(() => {
    if (reduce || !main.current || typeof Element.prototype.animate !== 'function') return
    const animations = [...main.current.querySelectorAll<HTMLElement>('[data-mask-in]')].map(element =>
      element.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], {
        duration: 1000,
        delay: Number(element.dataset.maskIn),
        easing: 'cubic-bezier(.76,0,.24,1)',
        fill: 'backwards',
      }),
    )
    return () => animations.forEach(animation => animation.cancel())
  }, [pathname, reduce])
  return <div className="min-h-screen overflow-x-clip bg-background font-sans text-foreground antialiased">
    <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-30 opacity-[.055]" />
    <Header />
    <main ref={main} id="main"><Outlet /></main>
    <Footer />
  </div>
}

function ArrowBadge({ large = false }: { large?: boolean }) {
  return <span aria-hidden="true" className={`grid ${large ? 'size-8' : 'size-7'} place-items-center rounded-full bg-background font-bold text-foreground transition-transform duration-300 group-hover:translate-x-0.5`}>→</span>
}

function Contact({ fromWork = false }: { fromWork?: boolean }) {
  const { site } = usePortfolio()
  return <section className={`border-t border-border ${gutter} py-20 ${fromWork ? 'sm:py-28' : ''}`}>
    <div className={shell}>
      <p className={`${fromWork ? '' : 'max-w-[30ch]'} font-serif text-3xl italic leading-snug sm:text-5xl`}>{site.home.contact}</p>
      <a className={`${cta} mt-8 bg-primary py-3.5 pr-6 pl-3.5 text-base text-primary-foreground hover:bg-foreground hover:text-background`} href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer"><ArrowBadge large />{site.home.contactCta}</a>
      {fromWork ? <Link className="nav-line ml-5 text-sm text-muted-foreground hover:text-foreground" to="/">Back home</Link> : <p className="mt-6 text-sm text-muted-foreground">WhatsApp {site.phoneLabel} — {site.home.availability}</p>}
    </div>
  </section>
}

function Hero() {
  const { site: { home } } = usePortfolio()
  return <section className={`relative ${gutter} pt-4 pb-16 sm:pb-24`}>
    <div className={`relative min-h-[650px] ${shell}`}>
      <span aria-hidden="true" className="absolute top-2 left-[6%] hidden size-20 rounded-full border-2 border-dashed border-accent/70 motion-safe:animate-float sm:block" />
      <span aria-hidden="true" className="absolute top-24 left-[38%] hidden size-4 rounded-full bg-rose sm:block" />
      <span aria-hidden="true" className="absolute top-8 right-[14%] hidden size-16 rounded-full border-2 border-dashed border-primary/60 motion-safe:animate-float sm:block" />
      <p className={`mb-4 ${label} sm:hidden`}>{home.eyebrow}</p>
      <h1 aria-label={`${home.first} ${home.last}${home.punctuation}`} className="relative max-w-[24ch] font-display text-[clamp(5rem,16vw,15rem)] leading-[0.8] break-words uppercase max-[359px]:text-[min(5rem,21vw)]">
        <span className="block" data-mask-in="0">{home.first}</span>
        <span className="block" data-mask-in="160"><span className="inline-block max-w-full rounded-lg bg-primary px-2 text-primary-foreground sm:px-3">{home.last}</span><span className="text-accent">{home.punctuation}</span></span>
      </h1>
      <div className="relative z-10 mt-8 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[46ch] motion-safe:animate-entrance motion-safe:[animation-delay:.24s]">
          <p className="font-serif text-xl leading-snug italic sm:text-2xl">{home.description}</p>
          <Link to={home.ctaUrl} className={`${cta} mt-6 bg-foreground py-3 pr-5 pl-3 text-sm text-background hover:bg-primary hover:text-primary-foreground`}><ArrowBadge />{home.cta}</Link>
        </div>
        <div className="relative shrink-0 self-center motion-safe:animate-entrance motion-safe:[animation-delay:.32s] md:self-end">
          <span aria-hidden="true" className="absolute -inset-3 -rotate-3 rounded-lg bg-secondary/70" />
          <div className="relative h-[300px] w-[240px] rotate-[1.5deg] overflow-hidden rounded-lg shadow-plate ring-1 ring-border transition-transform duration-700 ease-out hover:rotate-0 sm:h-[350px] sm:w-[280px]">
            <ArtworkImage item={home.portrait} className="h-full w-full object-cover" width={768} height={960} priority />
          </div>
          <span aria-hidden="true" className="absolute -top-5 -right-5 grid size-16 place-items-center rounded-full bg-secondary text-sm font-bold ring-1 ring-border motion-safe:animate-star">★</span>
          <span className="absolute -bottom-4 -left-4 inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-medium shadow-plate ring-1 ring-border"><span className="size-2 rounded-full bg-accent" />{home.location}</span>
        </div>
      </div>
    </div>
  </section>
}

function Marquee() {
  return <div className="group flex overflow-hidden border-y border-border bg-secondary/40 py-3 [mask-image:linear-gradient(90deg,transparent,black_7%_93%,transparent)]">
    <div className="flex w-max motion-safe:animate-marquee group-hover:[animation-play-state:paused]">
      {[0, 1].map(copy => <div key={copy} aria-hidden={!!copy} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-10 sm:pr-10">
        {['Brand identity', 'Graphic design', 'Art direction', 'Campaign design', 'Flyer design'].map(service => <span key={service} className="flex items-center gap-6 whitespace-nowrap sm:gap-10"><span className="font-display text-lg uppercase sm:text-2xl">{service}</span><span aria-hidden="true" className="text-primary">✳</span></span>)}
      </div>)}
    </div>
  </div>
}

function Home() {
  const { projects, site } = usePortfolio()
  const featured = projects.filter(project => project.data.featured)
  return <>
    <Hero /><Marquee />
    <section className={`${gutter} py-16`}>
      <div className={shell}>
        <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><h2 className="font-display text-4xl uppercase sm:text-5xl">Selected work</h2><Link className="nav-line self-start text-sm text-muted-foreground hover:text-foreground sm:self-auto" to="/work">{featured.length === 4 ? 'View all four projects →' : 'View all projects →'}</Link></Reveal>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {featured.map((project, i) => {
            const { title, category, cardLabel, images } = project.data
            const cover = project.data.cover ?? images.find(item => !item.video)
            return <Reveal key={project.id} className={i % 2 ? 'sm:mt-12' : undefined}>
            <Link to={`/work#${project.slug}`} className="group block">
              <div className={`relative overflow-hidden rounded-lg bg-muted ring-1 ring-border transition-shadow duration-500 group-hover:shadow-plate ${i === 0 ? 'sm:aspect-[4/3]' : 'sm:aspect-[4/5]'}`}>
                {cover ? <ArtworkImage item={cover} width={1200} height={912} eager className="h-auto max-h-[32rem] w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.035] sm:h-full sm:max-h-none sm:object-cover" /> : <span className="grid min-h-24 place-items-center text-sm text-muted-foreground">No cover artwork</span>}
                <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-foreground/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute bottom-3 left-3 inline-flex translate-y-3 items-center gap-2 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold tracking-wide uppercase opacity-0 ring-1 ring-border backdrop-blur-sm transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">View project <ArrowUpRight size={13} /></span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-4"><h3 className="nav-line font-semibold group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100">{title}</h3><span className={`text-right text-xs font-medium uppercase ${cardColors[i % cardColors.length]}`}>{cardLabel || category}</span></div>
            </Link>
          </Reveal>})}
        </div>
      </div>
    </section>
    <section aria-label="Services" className={`border-t border-border ${gutter} py-16`}>
      <div className={`${shell} grid gap-10 md:grid-cols-2`}>
        {site.services.map(({ title: name, description, color }, i) => <Reveal className="flex items-start gap-4" delay={i * .09} key={`${i}-${name}`}>
          <span className={`font-display text-3xl leading-none ${color}`}>{padded(i + 1)}</span>
          <div><h3 className="text-lg font-semibold">{name}</h3><p className="mt-1 max-w-[40ch] text-sm leading-relaxed text-muted-foreground">{description}</p></div>
        </Reveal>)}
      </div>
    </section>
    <Contact />
  </>
}

function PageIntro({ eyebrow, first, last, description, work = false, reviews = false }: { eyebrow: string; first: string; last: string; description?: string; work?: boolean; reviews?: boolean }) {
  return <section className={`${gutter} pt-10 pb-16 ${reviews ? 'sm:pb-20' : 'sm:pb-24'}`}>
    <div className={shell}>
      <p className={`${label} ${reviews ? '' : 'motion-safe:animate-entrance'}`}>{eyebrow}</p>
      <h1 data-mask-in={reviews ? undefined : 160} className={`mt-5 font-display leading-[.82] uppercase ${work ? 'text-[clamp(5rem,16vw,13rem)] max-[359px]:text-[min(5rem,22vw)]' : 'text-[clamp(4.5rem,14vw,12rem)]'}`}>{first}<br /><span className="text-primary">{last}</span></h1>
      {work ? <div className="mt-10 grid gap-6 border-t border-border pt-6 motion-safe:animate-entrance motion-safe:[animation-delay:.24s] md:grid-cols-2">
        <p className="font-serif text-2xl leading-snug italic sm:text-3xl">{description}</p>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:justify-self-end">My work moves from strategy and concept through identity, art direction, print, and digital rollout. Each system is designed to stay coherent as it grows.</p>
      </div> : description && <p className="mt-10 max-w-2xl border-t border-border pt-6 font-serif text-2xl leading-snug italic motion-safe:animate-entrance motion-safe:[animation-delay:.24s] sm:text-3xl">{description}</p>}
    </div>
  </section>
}

function MotionArtwork({ item }: { item: Artwork }) {
  const [failed, setFailed] = useState(false)
  const reduce = useReducedMotion()
  return failed ? <span className="grid h-full place-items-center p-4 text-sm">Artwork unavailable: {item.alt}</span>
    : <video src={item.src} aria-label={item.alt} className="h-full w-full object-contain" autoPlay={!reduce} muted loop={!reduce} playsInline controls={!!reduce} preload="metadata" onError={() => setFailed(true)} />
}

function Gallery({ items, name, format = 'wide', design = false }: { items: Artwork[]; name: string; format?: 'wide' | 'print' | 'digital'; design?: boolean }) {
  const [index, setIndex] = useState(0)
  const reduce = useReducedMotion()
  const [viewport, carousel] = useEmblaCarousel({ loop: true, duration: 28 })
  useEffect(() => {
    if (!carousel) return
    const update = () => setIndex(carousel.selectedScrollSnap())
    update()
    carousel.on('select', update).on('reInit', update)
    return () => { carousel.off('select', update).off('reInit', update) }
  }, [carousel])
  const total = items.length
  const move = (step: number) => step < 0 ? carousel?.scrollPrev(!!reduce) : carousel?.scrollNext(!!reduce)
  const item = items[index] ?? items[0]
  if (!item) return <p className="text-sm text-muted-foreground">No artwork is currently published in this collection.</p>
  const iconButton = 'group inline-grid size-9 cursor-pointer place-items-center rounded-md text-sm transition-colors before:absolute before:-inset-1 before:content-[\'\'] relative'
  return <div role="group" aria-roledescription="carousel" aria-label={name} onKeyDown={e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1) }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); carousel?.scrollTo(e.key === 'Home' ? 0 : total - 1, true) }
  }}>
    <div ref={viewport} tabIndex={0} aria-label="Artwork viewport. Use the left and right arrow keys to navigate." className={`mx-auto w-full overflow-hidden rounded-lg ring-1 ring-border ${format === 'wide' ? 'aspect-[4/3] bg-muted' : format === 'print' ? 'aspect-[4/5] max-w-[40rem] bg-muted' : 'aspect-[4/5] max-w-[38rem] bg-foreground'}`}>
      <div className="flex h-full touch-pan-y">
        {items.map((slide, i) => <div key={slide.src} className="h-full min-w-0 flex-[0_0_100%]" aria-hidden={i !== index}>
          {slide.video && i === index && reduce ? <MotionArtwork item={slide} /> : <button type="button" tabIndex={-1} aria-label={`View next ${design ? 'design' : 'image'}. Currently showing ${slide.label}, ${i + 1} of ${total}`} className="block h-full w-full cursor-e-resize overflow-hidden focus-visible:-outline-offset-4" onClick={() => move(1)}>
            {slide.video ? i === index && <MotionArtwork item={slide} /> : <ArtworkImage item={slide} className="h-full w-full object-contain" priority={i === 0} />}
          </button>}
        </div>)}
      </div>
    </div>
    <div className="mt-4">
      <div aria-live="polite" aria-atomic="true" className="flex items-baseline justify-between gap-4"><p className="text-sm font-semibold">{item.label}</p><p className="shrink-0 text-xs tabular-nums text-muted-foreground">{padded(index + 1)} / {padded(total)}</p></div>
      <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${(index + 1) / total * 100}%` }} /></div>
      <div className="mt-4 flex items-center justify-between gap-4"><p className="text-xs text-muted-foreground">Click the artwork or swipe to see the next {design ? 'design' : 'image'}.</p>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className={`${iconButton} border border-input bg-background shadow-sm hover:bg-accent hover:text-primary-foreground`} aria-label="Previous image" onClick={() => move(-1)}><ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" /></button>
          <button type="button" className={`${iconButton} bg-primary text-primary-foreground shadow-plate hover:bg-primary/90`} aria-label="Next image" onClick={() => move(1)}><ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></button>
        </div>
      </div>
    </div>
  </div>
}

function Work() {
  const { projects } = usePortfolio()
  return <>
    <PageIntro eyebrow="Portfolio / 2024—2026" first="Selected" last="work." description="Six visual stories built to give ambitious ideas a memorable face." work />
    {projects.map(({ id, slug, data: project }, i) => {
      const isLaa = project.layout === 'laa'
      const design = project.format === 'digital'
      const gallery = <Gallery name={`${project.title} gallery`} items={project.images.length ? project.images : project.cover ? [project.cover] : []} design={design} format={project.format} />
      const [lead, ...paragraphs] = project.full.split(/\n\s*\n/)
      return <article key={id} id={slug} className={`scroll-mt-24 border-t border-border ${section}`}>
        {id === 'mavelle-kitchen' && slug !== 'food-flyer-design' && <span id="food-flyer-design" className="block scroll-mt-24" />}
        <div className={shell}>
          <Reveal className="mb-6 flex items-baseline justify-between gap-4"><div className="flex items-baseline gap-4 sm:gap-8"><span className="font-display text-2xl text-primary">{padded(i + 1)}</span><h2 className="font-display text-4xl uppercase sm:text-6xl">{project.title}</h2></div><span className="text-sm text-muted-foreground">{project.year}</span></Reveal>
          <Reveal delay={.08}>
            {isLaa && project.cover ? <div className="overflow-hidden rounded-lg bg-accent"><ArtworkImage item={project.cover} width={1200} height={912} className="h-auto max-h-[80vh] w-full object-contain sm:aspect-[4/3] sm:max-h-none sm:object-cover" /></div> : gallery}
          </Reveal>
          <Reveal delay={.14} className="mt-6 grid gap-3 md:grid-cols-2"><p className="text-sm font-semibold uppercase">{project.category}</p><p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{project.description}</p></Reveal>
          {(lead || (isLaa && project.cover)) && <div className="mt-12">
            {lead && <div className="grid gap-8 border-t border-border pt-8 md:grid-cols-2">
              <p className="font-serif text-2xl leading-snug italic">{lead}</p>
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">{paragraphs.map((p, n) => <p key={n}>{p}</p>)}</div>
            </div>}
            {isLaa && project.cover && <div className="mt-8">{gallery}</div>}
          </div>}
        </div>
      </article>
    })}
    <Contact fromWork />
  </>
}

function Church() {
  const { site } = usePortfolio()
  const recap = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  return <>
    <PageIntro eyebrow="Flyer design" {...site.pages.church} />
    <section className="border-y border-border bg-primary text-primary-foreground">
      <div className={`${shell} ${section}`}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="text-xs font-semibold uppercase opacity-80 motion-safe:animate-entrance">Carousel post · ICFCWJ</p><h2 data-mask-in="160" className="mt-4 font-display text-[clamp(2.75rem,8vw,6.5rem)] leading-[.85] uppercase">{site.recapTitle}<br />{site.recapSubtitle}</h2></div>
          <p className="max-w-sm font-serif text-xl leading-snug italic opacity-90 motion-safe:animate-entrance motion-safe:[animation-delay:.24s] sm:text-2xl">{site.recapDescription}</p>
        </div>
        <div ref={recap} role="region" aria-label="Sunday recap posts" tabIndex={0} className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] motion-safe:animate-entrance motion-safe:[animation-delay:.32s] sm:-mx-10 sm:gap-6 sm:px-10">
          {site.recap.map((item, i) => <figure key={item.src} className="w-[72vw] shrink-0 snap-center sm:w-[30vw] lg:w-[24vw]">
            <div className={`relative overflow-hidden rounded-lg bg-background/10 transition-transform duration-300 hover:-translate-y-1 ${i % 2 ? 'sm:rotate-1' : 'sm:-rotate-1'} sm:hover:rotate-0`}>
              <ArtworkImage item={item} className="aspect-[4/5] w-full object-cover" />
              <figcaption className="absolute top-3 left-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold tabular-nums">{padded(i + 1)}</figcaption>
            </div>
          </figure>)}
        </div>
        <button type="button" className="relative mt-4 block cursor-pointer text-left text-sm uppercase opacity-70 before:absolute before:-inset-y-3 before:inset-x-0 before:content-[''] hover:opacity-100" onClick={() => {
          const el = recap.current
          if (!el) return
          const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 3
          const itemWidth = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth
          const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0
          el.scrollTo({ left: end ? 0 : el.scrollLeft + itemWidth + gap, behavior: reduce ? 'instant' : 'smooth' })
        }}>{site.recap.length === 7 ? 'Scroll sideways to see all seven posts →' : 'Scroll sideways to see the posts →'}</button>
      </div>
    </section>
    <section className={section}><div className={shell}>
      <p className={label}>The collection</p>
      <h2 className="mt-4 font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[.85] uppercase">Flyers.</h2>
      <div className="mt-12"><Gallery items={site.church} name="Church flyers collection" format="print" /></div>
    </div></section>
  </>
}

function CampaignPage({ kind }: { kind: 'health' | 'fintech' }) {
  const { site, projects } = usePortfolio()
  const health = kind === 'health'
  const collection = projects.find(p => p.data.collection === kind)?.data
  return <>
    <PageIntro eyebrow={health ? 'Flyer design' : 'Campaign design'} {...site.pages[kind]} />
    <section className={`border-t border-border ${section}`}><div className={shell}><Gallery key={kind} name={health ? 'Health flyers' : 'Fintech designs'} items={collection?.images ?? []} format="digital" design /></div></section>
  </>
}

function Reviews() {
  const { reviews, connected } = usePortfolio()
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const name = form.elements.namedItem('name') as HTMLInputElement
    const comment = form.elements.namedItem('comment') as HTMLTextAreaElement
    if (!String(data.get('name')).trim()) { name.setCustomValidity('Please enter your name.'); name.reportValidity(); return }
    if (String(data.get('comment')).trim().length < 5) { comment.setCustomValidity('Please write a little more.'); comment.reportValidity(); return }
    setSending(true)
    const { error } = await db.rpc('submit_portfolio_review', { reviewer: String(data.get('name')), brand: String(data.get('company') || ''), stars: rating, review: String(data.get('comment')) })
    setSending(false)
    if (error) { setMessage('Your review could not be submitted. Please try again later.'); return }
    form.reset()
    setRating(5)
    setMessage('Thank you. Your review was submitted and is awaiting approval.')
  }
  const field = 'w-full rounded-lg border border-border bg-card px-4 py-3 text-sm focus:border-primary'
  return <>
    <PageIntro eyebrow="Kind words" first="Client" last="reviews." reviews />
    <section className={`border-t border-border ${gutter} py-14`}><div className={`${shell} grid gap-6 md:grid-cols-2`} aria-live="polite">
      {reviews.length ? reviews.map(review => <article key={review.id} className="rounded-lg border border-border bg-card p-6">
        <p className="tracking-wide text-accent" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}</p>
        <p className="my-3 whitespace-pre-wrap break-words font-serif text-2xl italic">{review.comment}</p>
        <p className="text-sm font-semibold">{review.name}{review.company ? ` · ${review.company}` : ''}</p>
      </article>) : <p className="font-serif text-2xl italic text-muted-foreground md:col-span-2">No reviews yet — be the first to share your experience.</p>}
    </div></section>
    <section className={`border-t border-border ${gutter} py-16`}>
      <div className="mx-auto max-w-2xl">
        <h2 className="font-display text-4xl uppercase sm:text-5xl">Leave a review</h2>
        <p className="mt-2 text-sm text-muted-foreground">Worked with me? I'd love to hear how it went. Reviews appear once approved.</p>
        <form className="mt-8 space-y-4" onSubmit={submit} onChange={() => setMessage('')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <input aria-label="Your name" name="name" placeholder="Your name *" autoComplete="name" required maxLength={80} className={field} onInput={e => e.currentTarget.setCustomValidity('')} />
            <input aria-label="Company / brand (optional)" name="company" placeholder="Company / brand (optional)" autoComplete="organization" maxLength={100} className={field} />
          </div>
          <fieldset className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
            <legend className="sr-only">Rating</legend>
            {[1, 2, 3, 4, 5].map(star => <label key={star} onMouseEnter={() => setHoverRating(star)} className={`grid min-h-11 w-8 cursor-pointer place-items-center rounded text-3xl transition-colors has-[:focus-visible]:outline-2 ${star <= (hoverRating || rating) ? 'text-accent' : 'text-muted-foreground'}`}>
              <input type="radio" className="sr-only" name="rating" value={star} aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} checked={rating === star} onChange={() => setRating(star)} /><span aria-hidden="true">★</span>
            </label>)}
          </fieldset>
          <textarea aria-label="How was working together?" name="comment" placeholder="How was working together? *" rows={5} required minLength={5} maxLength={1500} className={field} onInput={e => e.currentTarget.setCustomValidity('')} />
          <button type="submit" disabled={sending} className="group inline-flex cursor-pointer items-center gap-3 rounded-full bg-primary py-3 pr-6 pl-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-foreground hover:text-background disabled:opacity-60"><ArrowBadge />{sending ? 'Submitting…' : 'Submit review'}</button>
          {(message || !connected) && <p className="text-sm text-muted-foreground" role="status">{message || 'Review submissions require the connected moderation service.'}</p>}
        </form>
      </div>
    </section>
  </>
}

const router = createBrowserRouter([
  { path: '/admin/login', lazy: async () => ({ Component: (await import('./Admin')).Login }) },
  { path: '/admin', lazy: async () => ({ Component: (await import('./Admin')).StudioLayout }), children: [
    { index: true, lazy: async () => ({ Component: (await import('./Admin')).Overview }) },
    { path: 'projects', lazy: async () => ({ Component: (await import('./Admin')).Projects }) },
    { path: 'gallery', lazy: async () => ({ Component: (await import('./Admin')).GalleryManager }) },
    { path: 'content', lazy: async () => ({ Component: (await import('./Admin')).Content }) },
    { path: 'reviews', lazy: async () => ({ Component: (await import('./Admin')).Moderation }) },
    { path: 'settings', lazy: async () => ({ Component: (await import('./Admin')).Settings }) },
  ] },
  { Component: PublicRoot, children: [{
  Component: Layout,
  children: [
    { index: true, Component: Home },
    { path: 'work', Component: Work },
    { path: 'church-flyers', Component: Church },
    { path: 'fintech-designs', element: <CampaignPage kind="fintech" /> },
    { path: 'health-flyers', element: <CampaignPage kind="health" /> },
    { path: 'reviews', Component: Reviews },
    { path: '*', element: <section className={section}><div className={shell}><h1 className="font-display text-5xl uppercase">Page not found.</h1><Link className="nav-line mt-5 inline-block" to="/">Back home</Link></div></section> },
  ],
  }] },
])

function PublicRoot() {
  return <PortfolioProvider><Outlet /></PortfolioProvider>
}

export default function App() {
  return <RouterProvider router={router} />
}
