import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, Eye, FolderOpen, GripVertical, Image, LayoutGrid, LogOut, Menu, MessageSquare, Plus, Settings as SettingsIcon, Upload, X, FileText, Search } from 'lucide-react'
import { db, uploadArtwork, useArtworkSrc } from './cms'
import { defaultSite, type Activity, type Project, type Review, type Site } from './content-defaults'
import type { Artwork } from './artwork'

const links = [
  ['Overview', '/admin', LayoutGrid], ['Projects', '/admin/projects', FolderOpen],
  ['Gallery', '/admin/gallery', Image], ['Website Content', '/admin/content', FileText],
  ['Reviews', '/admin/reviews', MessageSquare], ['Settings', '/admin/settings', SettingsIcon],
] as const
const field = 'min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary'
const button = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50'
const solid = `${button} border-foreground bg-foreground text-background hover:bg-secondary hover:text-foreground`
const panel = 'rounded-lg border border-border bg-card'
const hint = 'text-sm leading-relaxed text-muted-foreground'
const accept = 'image/jpeg,image/png,image/webp'
const date = (value?: string) => value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
const errorText = (error: unknown) => error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Something went wrong. Please try again.'
const move = <T,>(list: T[], from: number, to: number) => {
  if (from === to || from < 0 || to < 0 || to >= list.length) return list
  const next = [...list]; next.splice(to, 0, next.splice(from, 1)[0]); return next
}
const slugify = (text: string) => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function Heading({ index, title, desc, actions }: { index: string; title: string; desc: string; actions?: ReactNode }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-border pb-7">
    <div><p className="mb-3 text-sm font-bold tracking-widest text-muted-foreground uppercase">{index}</p><h1 className="font-display text-5xl leading-[.95] uppercase sm:text-7xl">{title}<span className="text-primary">.</span></h1><p className="mt-3 max-w-xl font-serif text-xl italic">{desc}</p></div>{actions}
  </div>
}
function Label({ title, children }: { title: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{title}{children}</label>
}
function Badge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${['approved', 'published'].includes(status) ? 'bg-accent/15 text-foreground' : status === 'rejected' ? 'bg-primary/15 text-foreground' : 'bg-secondary/45 text-secondary-foreground'}`}>{status}</span>
}
function Thumb({ item, className = 'aspect-[4/3] w-full', fit = 'contain' }: { item?: Artwork | null; className?: string; fit?: 'contain' | 'cover' }) {
  const src = useArtworkSrc(item?.src)
  const [failed, setFailed] = useState('')
  return <div className={`grid overflow-hidden rounded-md bg-muted ${className}`}>{src && src !== failed && !item?.video ? <img src={src} alt={item?.alt || ''} onError={() => setFailed(src)} className={`h-full min-h-0 w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} loading="lazy" /> : <span className="grid place-items-center p-2 text-center text-sm text-muted-foreground"><Image size={20} aria-hidden />{item?.video ? 'Motion artwork' : failed ? 'Image unavailable' : item ? 'Loading artwork…' : 'No artwork'}</span>}</div>
}
function Confirm({ text, onCancel, onConfirm }: { text: string; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const node = ref.current; node?.showModal(); return () => node?.close() }, [])
  return <dialog ref={ref} onCancel={e => { e.preventDefault(); onCancel() }} className={`${panel} fixed inset-0 m-auto w-[min(90vw,28rem)] p-6 text-foreground backdrop:bg-foreground/45`}>
    <h2 className="font-display text-2xl uppercase">Confirm deletion</h2><p className="my-4 text-sm">{text}</p>
    <div className="flex justify-end gap-2"><button className={button} autoFocus onClick={onCancel}>Cancel</button><button className={solid} onClick={onConfirm}>Delete</button></div>
  </dialog>
}

function useAccess() {
  const [state, setState] = useState<{ loading: boolean; session: Session | null; allowed: boolean; error: string }>({ loading: true, session: null, allowed: false, error: '' })
  useEffect(() => {
    let active = true, version = 0
    const { data: { subscription } } = db.auth.onAuthStateChange((_event, session) => {
      const current = ++version
      if (!session) { setState({ loading: false, session: null, allowed: false, error: '' }); return }
      setState(previous => previous.session?.user.id === session.user.id ? previous : { loading: true, session, allowed: false, error: '' })
      window.setTimeout(async () => {
        const result = await db.rpc('is_portfolio_admin')
        if (active && current === version) setState({ loading: false, session, allowed: result.data === true, error: result.error ? 'Administrator access could not be verified. Check that the CMS migrations are applied.' : '' })
      }, 0)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])
  return state
}

export function Login() {
  const access = useAccess()
  const location = useLocation()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const next = typeof location.state?.from === 'string' && /^\/admin(?:\/|$)/.test(location.state.from) && !location.state.from.startsWith('/admin/login') ? location.state.from : '/admin'
  if (access.allowed) return <Navigate to={next} replace />
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError('')
    const form = new FormData(event.currentTarget)
    try {
      const result = await db.auth.signInWithPassword({ email: String(form.get('email')).trim(), password: String(form.get('password')) })
      if (result.error) throw result.error
    } catch (failure) { setError(errorText(failure)) } finally { setPending(false) }
  }
  return <main className="relative grid min-h-screen place-items-center bg-background px-5 py-12 text-foreground">
    <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-[.055]" />
    <div className={`${panel} relative w-full max-w-md p-7 shadow-plate sm:p-10`}>
      <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold"><span className="grid size-9 place-items-center rounded-full bg-primary font-bold text-primary-foreground">KE</span> Kayobola Ezekiel</Link>
      <p className="mb-2 text-sm font-semibold tracking-widest text-muted-foreground uppercase">Private studio</p>
      <h1 className="font-display text-5xl uppercase">Studio login<span className="text-primary">.</span></h1>
      <p className="mt-3 font-serif text-xl italic">Sign in to manage the portfolio.</p>
      {access.session && !access.loading ? <div className="mt-6 space-y-4"><p className={hint} role="alert">{access.error || 'This account is not authorized to access the studio.'}</p><button className={button} onClick={async () => { const result = await db.auth.signOut({ scope: 'local' }); if (result.error) setError(result.error.message) }}>Sign out</button></div> :
        <form className="mt-6 space-y-4" onSubmit={login}>
          <Label title="Email"><input className={field} name="email" type="email" autoComplete="username" required /></Label>
          <Label title="Password"><input className={field} name="password" type="password" autoComplete="current-password" required /></Label>
          <button className={`${solid} w-full`} disabled={pending || access.loading}>{pending || access.loading ? 'Verifying access…' : 'Sign in'}<ArrowRight size={17} /></button>
        </form>}
      {error && <p role="alert" className="mt-3 text-sm font-semibold">{error}</p>}
      <Link to="/" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16} /> Back to portfolio</Link>
    </div>
  </main>
}

type StudioData = { projects: Project[]; site: Site | null; reviews: Review[]; activity: Activity[] }
type Studio = StudioData & { session: Session; busy: boolean; perform: (operation: () => Promise<void>, message: string) => Promise<boolean> }
const useStudio = () => useOutletContext<Studio>()
const initial: StudioData = { projects: [], site: null, reviews: [], activity: [] }

export function StudioLayout() {
  const access = useAccess()
  const location = useLocation()
  const navigate = useNavigate()
  const [data, setData] = useState(initial)
  const [load, setLoad] = useState(true)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>()
  const drawer = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => { document.title = 'Studio | Kayobola Ezekiel'; window.scrollTo(0, 0); setOpen(false) }, [location.pathname])
  useEffect(() => { if (open) drawer.current?.showModal(); else if (drawer.current?.open) drawer.current.close() }, [open])
  async function refresh() {
    const [p, s, r, a] = await Promise.all([
      db.from('portfolio_projects').select('*').order('position').order('id'),
      db.from('portfolio_site').select('data').eq('id', true).maybeSingle(),
      db.from('portfolio_reviews').select('*').order('created_at', { ascending: false }),
      db.from('portfolio_activity').select('*').order('created_at', { ascending: false }).limit(12),
    ])
    const error = p.error || s.error || r.error || a.error
    if (error) throw error
    setData({ projects: p.data as Project[], site: (s.data?.data ?? null) as Site | null, reviews: r.data as Review[], activity: a.data as Activity[] })
  }
  function loadStudio() {
    setLoad(true); setFeedback(undefined)
    void refresh().catch(e => setFeedback({ text: errorText(e), error: true })).finally(() => setLoad(false))
  }
  useEffect(() => { if (access.allowed) loadStudio() }, [access.allowed])
  async function perform(operation: () => Promise<void>, message: string) {
    setFeedback(undefined); setBusy(true)
    try {
      await operation()
      const log = await db.from('portfolio_activity').insert({ message: message.slice(0, 300) })
      try {
        await refresh()
        setFeedback({ text: log.error ? `${message} Activity could not be recorded.` : message })
      } catch { setFeedback({ text: `${message} Refresh the dashboard to see the latest data.` }) }
      return true
    } catch (e) { setFeedback({ text: errorText(e), error: true }); return false }
    finally { setBusy(false) }
  }
  if (access.loading) return <main className="grid min-h-screen place-items-center bg-background text-sm" role="status">Verifying studio access…</main>
  if (!access.session || !access.allowed) return <Navigate to="/admin/login" state={{ from: location.pathname + location.search }} replace />
  const user = access.session.user
  const profile = String(user.user_metadata?.display_name || 'Studio administrator')
  const current = links.find(([, path]) => path === location.pathname)?.[0] || 'Overview'
  async function logout() {
    const result = await db.auth.signOut()
    if (result.error) { setFeedback({ text: result.error.message, error: true }); return }
    navigate('/admin/login', { replace: true })
  }
  const sidebar = <div className="flex min-h-full flex-col p-5">
    <div className="mb-10 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">KE</span><div><p className="text-sm font-bold">Kayobola Ezekiel</p><p className={hint}>Studio workspace</p></div></div>
    <nav aria-label="Studio navigation" className="grid gap-1">{links.map(([text, to, Icon]) => <NavLink key={to} to={to} end className={({isActive}) => `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${isActive ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon size={18} />{text}</NavLink>)}</nav>
    <div className="mt-auto space-y-2 border-t border-border pt-4">
      <a className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold" href="/" target="_blank" rel="noreferrer"><ArrowUpRight size={17} /> View live website</a>
      <Link to="/admin/settings" className="block rounded-lg bg-muted px-3 py-2 text-sm"><span className="block truncate font-semibold">{profile}</span><span className="block truncate text-muted-foreground">{user.email}</span></Link>
      <button onClick={logout} className="flex min-h-11 w-full cursor-pointer items-center gap-2 px-3 text-sm text-muted-foreground hover:text-foreground"><LogOut size={17} /> Logout</button>
    </div>
  </div>
  return <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
    <aside className="sticky top-0 hidden h-screen overflow-auto border-r border-border bg-card lg:block">{sidebar}</aside>
    <dialog ref={drawer} aria-label="Studio navigation" onCancel={e => { e.preventDefault(); setOpen(false) }} className="fixed inset-y-0 left-0 m-0 h-full max-h-full w-[min(86vw,300px)] bg-card text-foreground backdrop:bg-foreground/50 lg:hidden"><button autoFocus className="absolute top-3 right-2 grid size-11 place-items-center" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={20} /></button>{sidebar}</dialog>
    <div className="min-w-0">
      <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur md:px-9"><div className="flex items-center gap-3"><button className="grid size-11 place-items-center lg:hidden" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22} /></button><p className="text-sm font-semibold"><span className="text-muted-foreground">Studio / </span>{current}</p></div><span className="hidden items-center gap-2 text-sm text-muted-foreground sm:inline-flex"><span className="size-2 rounded-full bg-accent" /> Private workspace</span></header>
      <main className="mx-auto max-w-[92rem] px-5 py-8 md:px-9 md:py-11">
        {feedback && <div role={feedback.error ? 'alert' : 'status'} className={`mb-5 flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-2 text-sm font-semibold ${feedback.error ? 'bg-primary/10' : 'bg-secondary/30'}`}>{feedback.text}<button className="grid size-11 shrink-0 place-items-center" aria-label="Dismiss notification" onClick={() => setFeedback(undefined)}><X size={17} /></button></div>}
        {load ? <p role="status" className={hint}>Loading portfolio records…</p> : !data.site ? <div className={`${panel} p-6`}><h1 className="font-display text-3xl uppercase">Finish setup.</h1><p className={`my-3 ${hint}`}>Apply the schema and seed migrations in Supabase to load the original portfolio. No demo data replaces your stored content.</p><button className={button} onClick={loadStudio}>Retry connection</button></div> : <Outlet context={{ ...data, session: access.session, busy, perform } satisfies Studio} />}
      </main>
    </div>
  </div>
}

const actions = [
  ['Add new project', '/admin/projects?new=1', Plus], ['Upload artwork', '/admin/gallery', Upload],
  ['Edit homepage', '/admin/content', FileText], ['Review submissions', '/admin/reviews', MessageSquare],
] as const
export function Overview() {
  const { projects, reviews, site, activity } = useStudio()
  const published = projects.filter(p => p.status === 'published').length
  const images = new Set([...projects.flatMap(p => [...p.data.images, ...(p.data.cover ? [p.data.cover] : [])]), ...(site ? [site.home.portrait, ...site.church, ...site.recap] : [])].filter(i => !i.video).map(i => i.src)).size
  const stats = [['Total projects', projects.length, FolderOpen], ['Published projects', published, Check], ['Draft projects', projects.length - published, FileText], ['Gallery images', images, Image], ['Pending reviews', reviews.filter(r => r.status === 'pending').length, MessageSquare], ['Approved reviews', reviews.filter(r => r.status === 'approved').length, Check]] as const
  const recent = [...projects].sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || '')).slice(0, 5)
  return <>
    <Heading index="01 / Overview" title="Dashboard" desc="Manage your portfolio, artwork and website content." actions={<Link to="/admin/projects?new=1" className={solid}><Plus size={17} /> Add new project</Link>} />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{stats.map(([label, value, Icon]) => <div key={label} className={`${panel} flex items-start justify-between p-5`}><div><p className={hint}>{label}</p><p className="mt-3 font-display text-4xl">{String(value).padStart(2, '0')}</p></div><span className="grid size-9 place-items-center rounded-full bg-secondary/40"><Icon size={17} /></span></div>)}</div>
    <section className="my-8"><h2 className="mb-3 font-display text-2xl uppercase">Quick actions</h2><div className="flex flex-wrap gap-2">{actions.map(([label, url, Icon]) => <Link key={url} to={url} className={button}><Icon size={16} />{label}</Link>)}</div></section>
    <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
      <section className={`${panel} p-5`}><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl uppercase">Recent projects</h2><Link className="text-sm font-semibold" to="/admin/projects">View all →</Link></div>
        {recent.length ? recent.map(p => <Link to={`/admin/projects?edit=${encodeURIComponent(p.id)}`} key={p.id} className="flex items-center gap-3 border-t border-border py-3"><Thumb item={p.data.cover} className="h-11 w-14 shrink-0" fit="cover" /><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{p.data.title}</p><p className={hint}>{p.data.category}</p></div><Badge status={p.status} /></Link>) : <p className={hint}>No projects yet.</p>}
      </section>
      <section className={`${panel} p-5`}><h2 className="mb-4 font-display text-2xl uppercase">Recent activity</h2>{activity.length ? activity.map(a => <div key={a.id} className="border-t border-border py-3 text-sm"><p>{a.message}</p><p className={hint}>{date(a.created_at)}</p></div>) : <p className={hint}>No activity yet. Project edits, uploads and moderation actions will appear here.</p>}</section>
    </div>
  </>
}

async function saveProject(project: Project) {
  const { error } = await db.from('portfolio_projects').upsert({ ...project, updated_at: new Date().toISOString() }).select('id').single()
  if (error) throw error
}
async function saveSite(site: Site) {
  const { error } = await db.from('portfolio_site').upsert({ id: true, data: site }).select('id').single()
  if (error) throw error
}
function newProject(position: number): Project {
  return { id: crypto.randomUUID(), slug: '', position, status: 'draft', data: { title: '', category: '', year: new Date().getFullYear(), description: '', full: '', cover: null, images: [], featured: false, cardLabel: '', format: 'wide' } }
}

function ArtworkEditor({ items, onChange, cover, onCover, onUpload }: { items: Artwork[]; onChange: (images: Artwork[]) => void; cover?: Artwork | null; onCover?: (image: Artwork | null) => void; onUpload: (busy: boolean) => void }) {
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [remove, setRemove] = useState<number>()
  const [checked, setChecked] = useState<string[]>([])
  const drag = useRef<number | null>(null)
  async function upload(files: FileList | File[], replace?: number) {
    if (!files.length || uploading) return
    setUploading(true); onUpload(true); setError(''); const next = [...items]; const errors: string[] = []
    try {
      for (const [index, file] of Array.from(files).entries()) {
        setProgress(`Uploading ${index + 1} of ${files.length}: ${file.name}`)
        try {
          const item = await uploadArtwork(file)
          if (replace === undefined) next.push(item)
          else {
            const previous = next[replace]
            next[replace] = { ...item, label: previous.label, alt: previous.alt }
            if (cover?.src === previous.src) onCover?.(next[replace])
          }
        } catch (e) { errors.push(`${file.name}: ${errorText(e)}`) }
      }
      onChange(next)
      setProgress(errors.length === files.length ? '' : 'Upload finished. Save changes to update the collection.')
      setError(errors.join(' '))
    } finally { setUploading(false); onUpload(false) }
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><p className={hint}>{items.length} {items.length === 1 ? 'item' : 'items'} · Drag to reorder or use the arrow controls.</p>{checked.length > 0 && <button type="button" disabled={uploading} className={button} onClick={() => setRemove(-1)}>Remove selected ({checked.length})</button>}</div>
    <label className="grid min-h-28 cursor-pointer place-items-center rounded-lg border border-dashed border-input bg-background p-4 text-center text-sm font-semibold hover:bg-secondary/15 focus-within:outline-2" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void upload(e.dataTransfer.files) }}>
      <span className="grid justify-items-center gap-1"><Upload size={20} />Drop artwork or choose files<span className={hint}>JPG, PNG or WebP · Up to 20 MB each</span></span>
      <input className="sr-only" type="file" multiple accept={accept} disabled={uploading} onChange={e => { if (e.target.files) void upload(e.target.files); e.currentTarget.value = '' }} />
    </label>
    {progress && <p role="status" className={hint}>{progress}</p>}{error && <p role="alert" className="text-sm font-semibold">{error}</p>}
    {items.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map((item, index) => <div key={item.src + index} className={`${panel} min-w-0 p-3`} onDragOver={e => { if (drag.current !== null) e.preventDefault() }} onDrop={e => { if (drag.current !== null) { e.preventDefault(); onChange(move(items, drag.current, index)); drag.current = null } }}>
      <div className="relative"><Thumb item={item} /><span className="absolute top-2 left-2 rounded-full bg-card px-2 py-1 text-xs font-bold">{String(index + 1).padStart(2, '0')}</span><div className="absolute top-1 right-1 flex items-center rounded-md bg-card"><label className="grid size-11 place-items-center"><input type="checkbox" aria-label={`Select artwork ${index + 1}`} checked={checked.includes(item.src)} onChange={e => setChecked(e.target.checked ? [...checked, item.src] : checked.filter(s => s !== item.src))} /></label><span draggable={!uploading} onDragStart={e => { drag.current = index; e.dataTransfer.setData('text/plain', String(index)) }} onDragEnd={() => { drag.current = null }} className="grid size-11 cursor-grab place-items-center" title="Drag to reorder"><GripVertical size={17} /></span></div></div>
      <div className="mt-3 grid gap-2"><Label title="Caption"><input className={field} disabled={uploading} value={item.label} onChange={e => {const next={...item,label:e.target.value};onChange(items.map((image,i)=>i===index?next:image));if(cover?.src===item.src)onCover?.(next)}} /></Label>
        <Label title="Alternative text"><input className={field} disabled={uploading} value={item.alt} onChange={e => {const next={...item,alt:e.target.value};onChange(items.map((image,i)=>i===index?next:image));if(cover?.src===item.src)onCover?.(next)}} /></Label></div>
      <div className="mt-3 flex flex-wrap gap-1">
        <button type="button" className={button} aria-label={`Move artwork ${index + 1} earlier`} disabled={index === 0 || uploading} onClick={() => onChange(move(items, index, index - 1))}><ArrowUp size={16} /></button>
        <button type="button" className={button} aria-label={`Move artwork ${index + 1} later`} disabled={index === items.length - 1 || uploading} onClick={() => onChange(move(items, index, index + 1))}><ArrowDown size={16} /></button>
        <label className={`${button} focus-within:outline-2`}>Replace<input type="file" className="sr-only" accept={accept} disabled={uploading} onChange={e => { if (e.target.files?.[0]) void upload([e.target.files[0]], index); e.currentTarget.value = '' }} /></label>
        <button type="button" className={button} disabled={uploading} onClick={() => setRemove(index)}>Remove</button>
        {onCover && !item.video && <button type="button" className={button} disabled={uploading || cover?.src === item.src} onClick={() => onCover(item)}>{cover?.src === item.src ? 'Cover image' : 'Set cover'}</button>}
      </div>
    </div>)}</div> : <p className={`${panel} p-5 ${hint}`}>No artwork in this collection. Upload images to get started.</p>}
    {remove !== undefined && <Confirm text="Remove this artwork from the collection? This does not delete the original file or artwork used elsewhere." onCancel={() => setRemove(undefined)} onConfirm={() => {
      const next = items.filter((item, i) => remove === -1 ? !checked.includes(item.src) : i !== remove)
      onChange(next); if (cover && !next.some(item => item.src === cover.src) && items.some(item => item.src === cover.src)) {
        onCover?.(next.find(item => !item.video) ?? null)
      }
      setChecked([]); setRemove(undefined)
    }} />}
  </div>
}

function ProjectEditor({ initial, close }: { initial: Project; close: () => void }) {
  const { perform, busy, projects } = useStudio()
  const [draft, setDraft] = useState(initial)
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const update = (patch: Partial<Project['data']>) => setDraft(d => ({ ...d, data: { ...d.data, ...patch } }))
  async function commit(status: Project['status']) {
    setError('')
    const slug = slugify(draft.slug || draft.data.title)
    if (!slug || !draft.data.title.trim() || !draft.data.category.trim() || !Number.isInteger(draft.data.year) || draft.data.year < 1900 || draft.data.year > 2200) { setError('Enter a title, category, valid slug and year (1900–2200).'); return }
    if (projects.some(p => p.slug === slug && p.id !== draft.id)) { setError('That slug is already in use. Choose another.'); return }
    if (status === 'published' && !draft.data.cover && !draft.data.images.length) { setError('Add a cover or gallery artwork before publishing.'); return }
    if (await perform(() => saveProject({ ...draft, slug, status }), status === 'published' ? `Published ${draft.data.title}.` : `Saved draft: ${draft.data.title}.`)) close()
  }
  return <>
    <Heading index="02 / Project editor" title={initial.data.title ? 'Edit project' : 'New project'} desc="Compose the project, arrange its artwork, and preview it before publishing." actions={<button className={button} onClick={close}><ArrowLeft size={17} /> All projects</button>} />
    <form className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]" onSubmit={e => {e.preventDefault(); if (!uploading) setPreview(true)}}>
      <div className="space-y-5">
        <section className={`${panel} grid gap-4 p-5 sm:grid-cols-2`}><h2 className="font-display text-2xl uppercase sm:col-span-2">Project information</h2>
          <Label title="Project title"><input className={field} required maxLength={100} value={draft.data.title} onChange={e => update({title:e.target.value})} /></Label>
          <Label title="Slug"><input className={field} value={draft.slug} placeholder={slugify(draft.data.title) || 'project-name'} onChange={e => setDraft({...draft,slug:e.target.value})} /></Label>
          <Label title="Category"><input className={field} list="project-categories" required value={draft.data.category} onChange={e => update({category:e.target.value})} /><datalist id="project-categories">{[...new Set(projects.map(p => p.data.category))].map(c => <option key={c} value={c} />)}</datalist></Label>
          <Label title="Year"><input className={field} type="number" required min={1900} max={2200} value={draft.data.year || ''} onChange={e => update({year:Number(e.target.value)})} /></Label>
          <div className="space-y-4 sm:col-span-2"><Label title="Short description"><textarea className={field} rows={3} value={draft.data.description} onChange={e => update({description:e.target.value})} /></Label><Label title="Full description"><textarea className={field} rows={5} value={draft.data.full} onChange={e => update({full:e.target.value})} /></Label></div>
        </section>
        <section className={`${panel} p-5`}><h2 className="mb-4 font-display text-2xl uppercase">Artwork & gallery order</h2><ArtworkEditor items={draft.data.images} cover={draft.data.cover} onCover={cover => update({cover})} onChange={images => update({images})} onUpload={setUploading} /></section>
      </div>
      <div className="space-y-5">
        <section className={`${panel} space-y-3 p-5`}><h2 className="font-display text-2xl uppercase">Live preview</h2><Thumb item={draft.data.cover ?? draft.data.images[0]} /><h3 className="font-display text-2xl uppercase">{draft.data.title || 'Untitled project'}</h3><p className={hint}>{draft.data.category} · {draft.data.year}</p><p className={hint}>{draft.data.description}</p></section>
        <section className={`${panel} space-y-4 p-5`}><h2 className="font-display text-2xl uppercase">Publishing</h2><Badge status={initial.status} />
          <Label title="Display order"><input className={field} min={1} type="number" required value={draft.position + 1} onChange={e => setDraft({...draft,position:Math.max(0,Number(e.target.value)-1)})} /></Label>
          <Label title="Gallery format"><select className={field} value={draft.data.format} onChange={e => update({format:e.target.value as Project['data']['format']})}><option value="wide">Wide · 4:3</option><option value="print">Print · 4:5</option><option value="digital">Digital · 4:5</option></select></Label>
          <Label title="Homepage category label"><input className={field} value={draft.data.cardLabel} onChange={e => update({cardLabel:e.target.value})} /></Label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={draft.data.featured} onChange={e => update({featured:e.target.checked})} /> Feature on homepage</label>
          {error && <p role="alert" className="text-sm font-semibold">{error}</p>}
          <div className="flex flex-wrap gap-2"><button type="button" className={button} disabled={busy || uploading} onClick={() => void commit('draft')}>{busy ? 'Saving…' : initial.status === 'published' ? 'Unpublish & save draft' : 'Save draft'}</button><button className={solid} disabled={busy || uploading}><Eye size={16} /> Preview & publish</button></div>
        </section>
      </div>
    </form>
    {preview && <Preview project={draft} busy={busy} error={error} close={() => setPreview(false)} publish={() => void commit('published')} />}
  </>
}

function Preview({ project, close, publish, busy, error }: { project: Project; close: () => void; publish: () => void; busy: boolean; error: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { const el = dialog.current; el?.showModal(); return () => el?.close() }, [])
  return <dialog ref={dialog} onCancel={e => {e.preventDefault();close()}} className="fixed inset-0 m-auto max-h-[88dvh] w-[min(92vw,52rem)] overflow-auto rounded-lg border border-border bg-background p-6 text-foreground backdrop:bg-foreground/50 sm:p-9">
    <p className={`${hint} mb-3 uppercase`}>Unpublished preview</p><h2 className="font-display text-5xl uppercase">{project.data.title}</h2><p className={`${hint} my-3`}>{project.data.category} · {project.data.year}</p>
    <Thumb item={project.data.cover || project.data.images[0]} /><p className="mt-5 font-serif text-xl italic">{project.data.description}</p><p className="my-4 whitespace-pre-line text-sm">{project.data.full}</p>
    {project.data.images.length > 0 && <div className="my-4 flex gap-2 overflow-x-auto">{project.data.images.map((item, i) => <Thumb key={item.src+i} item={item} className="aspect-square w-24 shrink-0" />)}</div>}
    {error && <p role="alert" className="my-2 text-sm font-bold">{error}</p>}
    <div className="mt-5 flex flex-wrap justify-end gap-2"><button autoFocus className={button} disabled={busy} onClick={close}>Continue editing</button><button className={solid} disabled={busy} onClick={publish}>{busy ? 'Publishing…' : 'Publish project'}<ArrowRight size={16} /></button></div>
  </dialog>
}

export function Projects() {
  const { projects, busy, perform } = useStudio()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [remove, setRemove] = useState<Project>()
  const [creating, setCreating] = useState<Project | null>(null)
  const current = projects.find(p => p.id === params.get('edit'))
  const creation = params.has('new')
  useEffect(() => { if (creation) setCreating(newProject((projects.at(-1)?.position ?? -1) + 1)); else setCreating(null) }, [creation])
  if (current || (creation && creating)) return <ProjectEditor key={(current ?? creating)!.id} initial={(current ?? creating)!} close={() => setParams({})} />
  const matches = projects.filter(p => (!category || category === p.data.category) && `${p.data.title} ${p.slug} ${p.data.category}`.toLowerCase().includes(query.trim().toLowerCase()))
  async function reorder(project: Project, direction: number) {
    const index = projects.indexOf(project); const next = move(projects, index, index + direction)
    if (next === projects) return
    await perform(async () => {
      const { error } = await db.rpc('reorder_portfolio_projects', { ordered_ids: next.map(p => p.id) })
      if (error) throw error
    }, 'Updated project order.')
  }
  async function duplicate(p: Project) {
    let slug = `${p.slug}-copy`, counter = 2
    while (projects.some(item => item.slug === slug)) slug = `${p.slug}-copy-${counter++}`
    const copy: Project = { ...p, id: crypto.randomUUID(), slug, position: (projects.at(-1)?.position ?? -1) + 1, status: 'draft', data: {...p.data,title:`${p.data.title} (copy)`,featured:false,collection:undefined} }
    if (await perform(() => saveProject(copy), `Duplicated ${p.data.title} as a draft.`)) setParams({edit:copy.id})
  }
  return <>
    <Heading index="02 / Collection" title="Projects" desc="Shape the order and presentation of your portfolio." actions={<Link className={solid} to="?new=1"><Plus size={16} /> Add new project</Link>} />
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_17rem]"><Label title="Search projects"><div className="relative"><Search className="absolute top-3 left-3 text-muted-foreground" size={18} /><input className={`${field} pl-10`} placeholder="Title, slug or category" value={query} onChange={e => setQuery(e.target.value)} /></div></Label>
      <Label title="Category"><select className={field} value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{[...new Set(projects.map(p => p.data.category))].map(c => <option key={c}>{c}</option>)}</select></Label></div>
    <p className={`mb-3 ${hint}`}>{matches.length} of {projects.length} projects</p>
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{matches.map(p => <article key={p.id} className={`${panel} p-4`}>
      <Link to={`?edit=${encodeURIComponent(p.id)}`}><Thumb item={p.data.cover || p.data.images[0]} fit="cover" /><h2 className="mt-3 font-display text-2xl uppercase">{p.data.title}</h2></Link><div className="my-2 flex flex-wrap items-center gap-2"><Badge status={p.status} />{p.data.featured && <span className="text-xs font-bold">Featured</span>}<span className={hint}>{p.data.category} · {p.data.year}</span></div>
      <div className="mt-4 flex flex-wrap gap-1"><Link className={button} to={`?edit=${encodeURIComponent(p.id)}`}>Edit</Link><button className={button} disabled={busy} onClick={() => void duplicate(p)}>Duplicate</button><button className={button} disabled={busy} onClick={() => setRemove(p)}>Delete</button><button className={button} aria-label={`Move ${p.data.title} up`} disabled={busy || p === projects[0]} onClick={() => void reorder(p,-1)}><ArrowUp size={16} /></button><button className={button} aria-label={`Move ${p.data.title} down`} disabled={busy || p === projects.at(-1)} onClick={() => void reorder(p,1)}><ArrowDown size={16} /></button></div>
    </article>)}</div>
    {!matches.length && <div className={`${panel} p-6 ${hint}`}>No projects match these filters.</div>}
    {remove && <Confirm text={`Delete ${remove.data.title} from the portfolio? This cannot be undone.`} onCancel={() => setRemove(undefined)} onConfirm={() => { const p=remove; setRemove(undefined); void perform(async () => { const {error}=await db.from('portfolio_projects').delete().eq('id',p.id).select('id').single(); if(error) throw error }, `Deleted ${p.data.title}.`) }} />}
  </>
}

export function GalleryManager() {
  const { projects, site, busy, perform } = useStudio()
  const [collection, setCollection] = useState(projects[0]?.id ?? 'church')
  const project = projects.find(p => p.id === collection)
  const group = collection === 'recap' ? 'recap' : 'church'
  const images = project?.data.images ?? site?.[group] ?? []
  return <><Heading index="03 / Artwork library" title="Gallery" desc="Upload original artwork, arrange the sequence, and refine captions." />
    <div className="mb-5 max-w-md"><Label title="Assign to collection"><select className={field} value={collection} onChange={e => setCollection(e.target.value)}>{projects.map(p => <option key={p.id} value={p.id}>{p.data.title}</option>)}<option value="church">Church flyers collection</option><option value="recap">Sunday recap</option></select></Label></div>
    <GalleryGroup key={collection} images={images} project={project} busy={busy} save={async (next, cover) => perform(() => project ? saveProject({...project,data:{...project.data,images:next,cover}}) : saveSite({...site!,[group]:next}), 'Saved gallery changes.')} />
  </>
}
function GalleryGroup({ images, project, save, busy }: { images: Artwork[]; project?: Project; save: (images: Artwork[], cover: Artwork | null) => Promise<boolean>; busy: boolean }) {
  const [items,setItems]=useState(images)
  const [cover,setCover]=useState(project?.data.cover ?? null)
  const [uploading, setUploading] = useState(false)
  const dirty = JSON.stringify([items,cover]) !== JSON.stringify([images,project?.data.cover ?? null])
  return <section className={`${panel} p-4 sm:p-6`}><ArtworkEditor items={items} onChange={setItems} cover={cover} onCover={project ? setCover : undefined} onUpload={setUploading} /><div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border pt-4"><button type="button" className={solid} disabled={busy || uploading || !dirty} onClick={() => void save(items,cover)}>{busy ? 'Saving…' : 'Save gallery'}</button><p className={hint}>{dirty ? 'Save to update this collection.' : 'Gallery is up to date.'}</p></div></section>
}

function SiteFields({ data, update, keys }: { data: Record<string,string>; update: (key: string,value: string) => void; keys: readonly (readonly [string,string])[] }) {
  return <div className="grid gap-4 sm:grid-cols-2">{keys.map(([key,label]) => <Label key={key} title={label}>{key.toLowerCase().includes('description') || key === 'copyright' ? <textarea required className={field} rows={3} value={data[key]} onChange={e => update(key,e.target.value)} /> : <input required={key !== 'punctuation'} className={field} value={data[key]} onChange={e => update(key,e.target.value)} />}</Label>)}</div>
}
const homeFields = [['first','Heading · first line'],['last','Heading · second line'],['punctuation','Heading punctuation'],['eyebrow','Category label'],['description','Hero description'],['location','Location'],['cta','Hero button text'],['ctaUrl','Hero button destination'],['contact','Contact heading'],['contactCta','Contact button text'],['availability','Availability message']] as const
function safeLink(value: string) {
  if (/^\/(?![\/\\])/.test(value) && !/[\\\s]/.test(value)) return true
  try { return ['https:','http:'].includes(new URL(value).protocol) } catch { return false }
}

export function Content() {
  const { site, perform, busy, projects } = useStudio()
  const [draft,setDraft] = useState(site ?? defaultSite)
  const [tab,setTab] = useState('Homepage')
  const [note,setNote] = useState('')
  const [portraitBusy,setPortraitBusy] = useState(false)
  const [featured, setFeatured] = useState(() => projects.filter(p => p.data.featured).map(p => p.id))
  function save(e: FormEvent) {
    e.preventDefault();setNote('')
    if (!safeLink(draft.home.ctaUrl)) {setNote('Enter a site path or an HTTPS URL for the hero button.');return}
    void perform(async () => {
      const { error } = await db.rpc('save_portfolio_content', { site_data: draft, featured_ids: featured })
      if (error) throw error
    }, 'Saved website content.')
  }
  return <><Heading index="04 / Editorial" title="Website content" desc="Edit the stories and details that visitors see on the live site." />
    <div className="mb-5 flex flex-wrap gap-2" aria-label="Content sections">{['Homepage','Services','Portfolio pages'].map(t => <button key={t} aria-pressed={tab===t} className={tab===t ? solid : button} onClick={() => setTab(t)}>{t}</button>)}</div>
    <form onSubmit={save} className={`${panel} space-y-6 p-5 sm:p-7`}>
      {tab==='Homepage' && <><h2 className="font-display text-3xl uppercase">Homepage</h2>
        <SiteFields data={Object.fromEntries(homeFields.map(([key]) => [key, draft.home[key]]))} keys={homeFields} update={(key,value) => setDraft(d=>({...d,home:{...d.home,[key]:value}}))}/>
        <div className="max-w-xs space-y-3"><Thumb item={draft.home.portrait}/><label className={`${button} focus-within:outline-2`}><Upload size={16}/>{portraitBusy?'Uploading…':'Replace portrait'}<input className="sr-only" type="file" accept={accept} disabled={portraitBusy} onChange={async e => {const file=e.target.files?.[0];if(!file)return;setPortraitBusy(true);setNote('');try{const portrait=await uploadArtwork(file);setDraft(d=>({...d,home:{...d.home,portrait}}))}catch(err){setNote(errorText(err))}finally{setPortraitBusy(false)}}}/></label><Label title="Portrait alternative text"><input className={field} value={draft.home.portrait.alt} onChange={e=>setDraft(d=>({...d,home:{...d.home,portrait:{...d.home.portrait,alt:e.target.value}}}))}/></Label></div>
        <fieldset className="grid gap-2"><legend className="mb-2 font-display text-2xl uppercase">Selected projects</legend>{projects.map(p=><label key={p.id} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={featured.includes(p.id)} onChange={e=>setFeatured(e.target.checked?[...featured,p.id]:featured.filter(id=>id!==p.id))}/>{p.data.title} <Badge status={p.status}/></label>)}</fieldset>
      </>}
      {tab==='Services' && <><h2 className="font-display text-3xl uppercase">Services</h2>{draft.services.map((s,i)=><section key={i} className="grid gap-3 rounded-lg border border-border p-4"><div className="flex justify-between gap-2"><span className="self-center font-display text-2xl">{String(i+1).padStart(2,'0')}</span><div className="flex gap-2"><button type="button" className={button} disabled={i===0} aria-label={`Move service ${i+1} up`} onClick={()=>setDraft(d=>({...d,services:move(d.services,i,i-1)}))}><ArrowUp size={16}/></button><button type="button" className={button} disabled={i===draft.services.length-1} aria-label={`Move service ${i+1} down`} onClick={()=>setDraft(d=>({...d,services:move(d.services,i,i+1)}))}><ArrowDown size={16}/></button></div></div><SiteFields data={s} keys={[['title','Service title'],['description','Description']]} update={(key,value)=>setDraft(d=>({...d,services:d.services.map((x,j)=>j===i?{...x,[key]:value}:x)}))}/></section>)}</>}
      {tab==='Portfolio pages' && <><h2 className="font-display text-3xl uppercase">Portfolio pages</h2>{(['church','fintech','health'] as const).map(p=><section key={p} className="space-y-3 border-b border-border pb-5"><h3 className="text-sm font-bold capitalize">{p} page</h3><SiteFields data={draft.pages[p]} keys={[['first','Heading · first line'],['last','Heading · second line'],['description','Page description']]} update={(key,value)=>setDraft(d=>({...d,pages:{...d.pages,[p]:{...d.pages[p],[key]:value}}}))}/></section>)}<SiteFields data={{recapTitle:draft.recapTitle,recapSubtitle:draft.recapSubtitle,recapDescription:draft.recapDescription}} keys={[['recapTitle','Recap title'],['recapSubtitle','Recap second line'],['recapDescription','Recap description']]} update={(key,value)=>setDraft(d=>({...d,[key]:value}))}/><Link className={button} to="/admin/gallery">Edit featured gallery artwork <ArrowUpRight size={16}/></Link></>}
      {note && <p role="alert" className="text-sm font-semibold">{note}</p>}<button className={solid} disabled={busy||portraitBusy}>{busy?'Saving…':'Save website content'}<ArrowRight size={16}/></button>
    </form>
  </>
}

export function Moderation() {
  const {reviews,busy,perform}=useStudio()
  const [filter,setFilter]=useState('pending')
  const [remove,setRemove]=useState<Review>()
  const rows=reviews.filter(r=>filter==='all'||r.status===filter)
  async function moderate(r:Review,status:'approved'|'rejected') {
    await perform(async()=>{const {error}=await db.from('portfolio_reviews').update({status}).eq('id',r.id).select('id').single();if(error)throw error},`${status==='approved'?'Approved':'Rejected'} review from ${r.name}.`)
  }
  return <><Heading index="05 / Kind words" title="Reviews" desc="Only approved testimonials appear on the public reviews page." />
    <div className="mb-5 flex flex-wrap gap-2">{['pending','approved','rejected','all'].map(s=><button key={s} className={`${s===filter?solid:button} capitalize`} aria-pressed={s===filter} onClick={()=>setFilter(s)}>{s} ({s==='all'?reviews.length:reviews.filter(r=>r.status===s).length})</button>)}</div>
    {!rows.length&&<div className={`${panel} p-6 ${hint}`}>No {filter==='all'?'':`${filter} `}reviews to display.</div>}
    <div className="grid gap-4 xl:grid-cols-2">{rows.map(r=><article key={r.id} className={`${panel} space-y-3 p-5`}><div className="flex justify-between gap-3"><div><h2 className="text-lg font-semibold">{r.name}</h2><p className={hint}>{r.company&&`${r.company} · `}{date(r.created_at)}</p></div><div><Badge status={r.status}/></div></div><p aria-label={`${r.rating} out of 5 stars`} className="tracking-widest text-accent">{'★'.repeat(r.rating)}<span className="text-muted-foreground">{'☆'.repeat(5-r.rating)}</span></p><p className="whitespace-pre-wrap break-words font-serif text-xl italic">{r.comment}</p><div className="flex flex-wrap gap-2"><button className={solid} disabled={busy||r.status==='approved'} onClick={()=>void moderate(r,'approved')}>Approve</button><button className={button} disabled={busy||r.status==='rejected'} onClick={()=>void moderate(r,'rejected')}>Reject</button><button className={button} disabled={busy} onClick={()=>setRemove(r)}>Delete</button></div></article>)}</div>
    {remove&&<Confirm text={`Permanently delete the review from ${remove.name}?`} onCancel={()=>setRemove(undefined)} onConfirm={()=>{const r=remove;setRemove(undefined);void perform(async()=>{const {error}=await db.from('portfolio_reviews').delete().eq('id',r.id).select('id').single();if(error)throw error},'Deleted review.')}}/>}
  </>
}

export function Settings() {
  const {site,session,busy,perform}=useStudio()
  const [draft,setDraft]=useState(site??defaultSite)
  const [display,setDisplay]=useState(String(session.user.user_metadata?.display_name??''))
  const [error,setError]=useState('')
  async function account(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const password=String(f.get('password')||'')
    if(await perform(async()=>{const {error}=await db.auth.updateUser({data:{display_name:display.trim()},...(password?{password}:{})});if(error)throw error},'Updated administrator profile.'))form.reset()
  }
  function save(e: FormEvent) {
    e.preventDefault();setError('')
    if(!/^\d{7,15}$/.test(draft.whatsapp)||draft.social.some(l=>!safeLink(l.url))) {setError('Enter a WhatsApp number with its country code (digits only) and valid link destinations.');return}
    void perform(()=>saveSite({...site!,whatsapp:draft.whatsapp,phoneLabel:draft.phoneLabel,copyright:draft.copyright,social:draft.social}),'Saved contact and footer settings.')
  }
  return <><Heading index="06 / Preferences" title="Settings" desc="Manage your account, contact details, and portfolio settings." />
    <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
      <div className="space-y-5"><form className={`${panel} space-y-4 p-5`} onSubmit={account}><h2 className="font-display text-3xl uppercase">Admin profile</h2><Label title="Display name"><input className={field} value={display} onChange={e=>setDisplay(e.target.value)}/></Label><Label title="Sign-in email"><input className={field} value={session.user.email??''} readOnly/></Label><Label title="New password (optional)"><input className={field} name="password" type="password" autoComplete="new-password" minLength={12}/></Label><p className={hint}>Password changes are handled by Supabase Auth. Use at least 12 characters.</p><button className={solid} disabled={busy}>{busy?'Saving…':'Save account'}</button></form>
      <section className={`${panel} space-y-3 p-5`}><h2 className="font-display text-3xl uppercase">Portfolio configuration</h2><p className={hint}>Choose featured projects and edit the portfolio page headings in Website Content.</p><Link className={button} to="/admin/content">Website content <ArrowUpRight size={16}/></Link></section></div>
      <form className={`${panel} space-y-4 p-5`} onSubmit={save}><h2 className="font-display text-3xl uppercase">Contact & footer</h2>
        <SiteFields data={{whatsapp:draft.whatsapp,phoneLabel:draft.phoneLabel,copyright:draft.copyright}} keys={[['whatsapp','WhatsApp number · digits only'],['phoneLabel','Displayed contact number'],['copyright','Copyright text']]} update={(key,value)=>setDraft(d=>({...d,[key]:value}))}/>
        {draft.social.map((link,i)=><div key={i} className="grid gap-2 border-t border-border pt-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end"><Label title={`Footer link ${i+1} label`}><input className={field} required value={link.label} onChange={e=>setDraft(d=>({...d,social:d.social.map((item,j)=>i===j?{...item,label:e.target.value}:item)}))}/></Label><Label title="Destination"><input className={field} required value={link.url} onChange={e=>setDraft(d=>({...d,social:d.social.map((item,j)=>i===j?{...item,url:e.target.value}:item)}))}/></Label><button type="button" className={button} aria-label={`Remove footer link ${i+1}`} onClick={()=>setDraft(d=>({...d,social:d.social.filter((_,j)=>i!==j)}))}><X size={16}/></button></div>)}
        <div className="flex flex-wrap gap-2"><button className={button} type="button" onClick={()=>setDraft(d=>({...d,social:[...d.social,{label:'',url:''}]}))}><Plus size={16}/> Add footer link</button><button className={solid} disabled={busy}>{busy?'Saving…':'Save settings'}</button></div>{error&&<p role="alert" className="text-sm font-semibold">{error}</p>}
      </form>
    </div>
  </>
}
