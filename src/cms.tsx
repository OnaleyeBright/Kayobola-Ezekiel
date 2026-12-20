import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import { defaultProjects, defaultSite, type Project, type Review, type Site } from './content-defaults'
import type { Artwork } from './artwork'

export const db = createClient(`https://${projectId}.supabase.co`, publicAnonKey)
export const bucket = 'portfolio-artwork'
const cache = new Map<string, { src: string; until: number }>()

export function useArtworkSrc(source?: string) {
  const [signed, setSigned] = useState<{ key: string; url: string }>({ key: '', url: '' })
  useEffect(() => {
    if (!source?.startsWith('cms:')) return
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const path = source.slice(4)
    async function load() {
      const hit = cache.get(path)
      if (hit && hit.until > Date.now() + 60_000) {
        if (active) { setSigned({ key: path, url: hit.src }); timer = setTimeout(load, hit.until - Date.now() - 60_000) }
        return
      }
      const { data } = await db.storage.from(bucket).createSignedUrl(path, 900)
      if (!active) return
      setSigned({ key: path, url: data?.signedUrl ?? '' })
      if (data) { cache.set(path, { src: data.signedUrl, until: Date.now() + 900_000 }); timer = setTimeout(load, 840_000) }
    }
    void load()
    return () => { active = false; clearTimeout(timer) }
  }, [source])
  if (!source?.startsWith('cms:')) return source
  return signed.key === source.slice(4) ? signed.url : undefined
}

const initial = { projects: defaultProjects, site: defaultSite, reviews: [] as Review[], connected: false }
const PortfolioContext = createContext(initial)
export const usePortfolio = () => useContext(PortfolioContext)

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(initial)
  useEffect(() => {
    let active = true
    async function load() {
      const [projects, site, reviews] = await Promise.all([
        db.from('portfolio_projects').select('*').eq('status', 'published').order('position').order('id'),
        db.from('portfolio_site').select('data').eq('id', true).maybeSingle(),
        db.from('portfolio_reviews').select('*').eq('status', 'approved').order('created_at', { ascending: false }),
      ])
      if (active) setContent(previous => ({
        projects: projects.error || !site.data ? previous.projects : projects.data as Project[],
        site: site.data ? { ...defaultSite, ...site.data.data as Site } : previous.site,
        reviews: reviews.error ? previous.reviews : reviews.data as Review[],
        connected: !reviews.error && !!site.data && !projects.error,
      }))
    }
    void load()
    const refresh = () => { if (document.visibilityState === 'visible') void load() }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const timer = window.setInterval(refresh, 30_000)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  return <PortfolioContext.Provider value={content}>{children}</PortfolioContext.Provider>
}

export async function uploadArtwork(file: File): Promise<Artwork> {
  const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
  const extension = extensions[file.type]
  if (!extension || file.size > 20 * 1024 * 1024 || !file.size) throw new Error('Choose a JPG, PNG, or WebP image up to 20 MB.')
  const { data: user, error: authError } = await db.auth.getUser()
  if (authError || !user.user) throw new Error('Sign in again before uploading artwork.')
  const path = `${user.user.id}/${crypto.randomUUID()}.${extension}`
  const { error } = await db.storage.from(bucket).upload(path, file, { contentType: file.type, cacheControl: '900' })
  if (error) throw error
  const label = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')
  return { src: `cms:${path}`, label, alt: label }
}
