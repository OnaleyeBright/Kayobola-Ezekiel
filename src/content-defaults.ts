import { artwork, type Artwork } from './artwork'

const socialLinks = [
  ['Instagram', 'https://www.instagram.com/theezekielmedia/'],
  ['Behance', 'https://www.behance.net/kayobololukulu'],
  ['LinkedIn', 'https://www.linkedin.com/in/kayobola-olukulujo-a15b58195'],
]
const services = [
  ['Brand identity', 'Logo systems, colour, typography, and guidelines that give a company a face worth remembering.', 'text-primary'],
  ['Graphic design', 'Editorial layouts, posters, packaging, and print direction with a clear point of view.', 'text-accent'],
  ['Art direction', 'Campaign concepts and visual systems built to travel across every surface a brand touches.', 'text-secondary-foreground'],
  ['Social media', 'Content strategy and social systems that support the brand without becoming the whole story.', 'text-rose'],
]
const projects = [
  { id: 'the-catalyst-circle', title: 'The Catalyst Circle', year: 2025, key: 'catalyst', category: 'Brand identity · Applications', description: 'The Catalyst Circle is a growth community for children and young people, guiding them through each stage of growing up — from school to the next big step. The identity pairs a rising figure, lifted by a guiding star, with a circle of belonging, set in deep green and gold to feel confident, hopeful and trustworthy.' },
  { id: 'laa-capital', title: 'LAA Capital', year: 2025, key: 'laa', category: 'Brand identity · Applications', description: 'A disciplined identity for a modern trading firm — built to convey confidence, precision, and long-term vision without unnecessary complexity.' },
  { id: 'social-media-design', title: 'Social Media Design', year: 2026, key: 'social', category: 'Campaign · Social media', description: 'A selection of promotional and campaign designs created for brands across travel, fashion, furniture, food, and creative services.' },
  { id: 'mavelle-kitchen', title: 'Food Flyer Design', year: 2026, key: 'food', category: 'Brand flyer design', description: 'A series of bold brand flyers for Mavelle Kitchen, a food business serving comforting Nigerian meals. Deep red and warm cream carry appetite and energy across menus, dish features and delivery promotions.' },
  { id: 'fintech-designs', title: 'Fintech Designs', year: 2026, key: 'fintech', category: 'Campaign · Fintech', description: 'Campaign and social media designs created for fintech brands — digital payments, trading and financial services, designed to feel clear, modern and trustworthy.' },
  { id: 'health-flyers', title: 'Health Flyers', year: 2026, key: 'health', category: 'Flyer design · Health', description: 'Flyer designs for clinics, wellness brands and medical campaigns — warm, reassuring and easy to trust.' },
] as const
const homeCards = [
  [projects[0], artwork.catalyst[0], 'Brand identity', 'text-primary'],
  [projects[1], artwork.laa[0], 'Brand identity', 'text-accent'],
  [projects[2], artwork.social[2], 'Campaign design', 'text-rose'],
  [projects[3], artwork.food[7], 'Brand flyer design', 'text-lilac'],
] as const
const churchDescription = 'Flyers for services, conferences, crusades and celebrations — designed to invite people in.'
const fintechDescription = 'Campaign and social designs for digital payments, trading and finance brands — clear, confident and trustworthy.'
export type Project = {
  id: string; slug: string; position: number; status: 'draft' | 'published'; updated_at?: string;
  data: { title: string; category: string; year: number; description: string; full: string; cover: Artwork | null; images: Artwork[]; featured: boolean; cardLabel: string; format: 'wide' | 'print' | 'digital'; layout?: 'laa'; collection?: 'fintech' | 'health' }
}

export const defaultProjects: Project[] = projects.map((p, position) => ({
  id: p.id, slug: p.id, position, status: 'published',
  data: { title: p.title, category: p.category, year: p.year, description: p.description,
    full: p.key === 'laa' ? 'LAA Capital is a modern trading firm grounded in a disciplined approach to markets and financial opportunities.\n\nThe brand represents a balance of strategic thinking, market intelligence, precision, and long-term vision. Every interaction should convey confidence, free from unnecessary complexity.\n\nFrom corporate communications to digital platforms, the identity is designed to create a cohesive and credible experience, with guidelines that keep the representation consistent across every touchpoint.' : '',
    cover: homeCards[position]?.[1] ?? artwork[p.key][0], images: artwork[p.key], featured: position < 4,
    cardLabel: homeCards[position]?.[2] ?? p.category,
    format: p.key === 'food' ? 'print' : position === 0 || position === 1 ? 'wide' : 'digital',
    ...(p.key === 'laa' ? { layout: 'laa' } : {}),
    ...(p.key === 'fintech' || p.key === 'health' ? { collection: p.key } : {}),
  },
}))

export const defaultSite = {
  home: {
    first: 'Kayobola', last: 'Ezekiel', punctuation: '.', eyebrow: 'Brand identity · Graphic design',
    description: 'I create bold, thoughtful brand identities and graphic design that help good ideas become impossible to overlook.',
    portrait: artwork.portrait[0], location: 'Based in Lagos', cta: 'View selected work', ctaUrl: '/work',
    contact: 'Have a brand that deserves a better story?', contactCta: 'Start a project', availability: 'currently taking selected projects',
  },
  services: services.map(([title, description, color]) => ({ title, description, color })),
  pages: {
    church: { first: 'Church', last: 'flyers.', description: churchDescription },
    fintech: { first: 'Fintech', last: 'designs.', description: fintechDescription },
    health: { first: 'Health', last: 'flyers.', description: projects[5].description },
  },
  church: artwork.church,
  recap: artwork.recap,
  recapTitle: 'Sunday', recapSubtitle: 'recap.',
  recapDescription: 'A seven-part recap carousel from the "For Such A Time" programme — one post for every moment of the weekend.',
  social: socialLinks.map(([label, url]) => ({ label, url })),
  whatsapp: '2349061362932', phoneLabel: '+234 906 136 2932',
  copyright: '© 2026 Kayobola Ezekiel — Brand identity & graphic design',
}
export type Site = typeof defaultSite
export type Review = { id: string; name: string; company: string; rating: number; comment: string; created_at: string; status: 'pending' | 'approved' | 'rejected' }
export type Activity = { id: number; message: string; created_at: string }
