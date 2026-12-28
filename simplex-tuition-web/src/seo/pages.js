import { FAQS, PHONE, PHONE_DISPLAY, REVIEW_COUNT } from '../data/content'
import { locations, getLocation } from '../data/locations'
import { CHAIN_PATH, MAP_PATH } from '../data/skillsChainCopy'
import { GROUNDWORK, GROUNDWORK_PATH } from '../data/groundworkCopy'
import { WHAT_HAPPENS_NEXT_PATH } from '../data/whatHappensNextCopy'
import { PRIVACY_PATH } from '../data/privacyCopy'
import { NEXT_YEAR_PATH } from '../data/nextYearCopy'
import { HOW_WE_TEACH_PATH } from '../data/howWeTeachCopy'
import { FREE_DIAGNOSTIC_PATH } from '../data/freeDiagnosticCopy'

// Per-page <head> data as plain functions, so the same values feed useSeo in
// the browser and the build-time prerender (scripts/prerender.js). Crawlers
// that don't run JavaScript only ever see the prerendered copy.

export const ORIGIN = 'https://simplextuition.com.au'
const OG_IMAGE = `${ORIGIN}/brand/end-card-1920x1080.png`
const NOINDEX = 'noindex, follow'

// Questions every suburb page repeats under its own local one.
const SHARED_FAQ_QUESTIONS = ['How much does it cost?', 'Is it really one-on-one?', 'Is the first lesson really free?', 'Will my child feel pushed?']

export function locationFaqs(loc) {
  return [loc.faq, ...FAQS.filter((f) => SHARED_FAQ_QUESTIONS.includes(f.q))]
}

// One business entity, with one @id, identical on every page. No street address
// is published, and no "review" node: Google ignores review markup a business
// writes about itself, so only the count shown on the page is repeated here.
function businessNode() {
  return {
    '@type': ['LocalBusiness', 'EducationalOrganization'],
    '@id': `${ORIGIN}/#business`,
    name: 'Simplex Tuition',
    description: 'One-on-one Maths and English tutoring for Kindergarten to Year 12 in Austral, NSW. Same tutor every week, at our Austral space or in your home.',
    url: `${ORIGIN}/`,
    telephone: PHONE,
    image: OG_IMAGE,
    address: { '@type': 'PostalAddress', addressLocality: 'Austral', addressRegion: 'NSW', postalCode: '2179', addressCountry: 'AU' },
    geo: { '@type': 'GeoCoordinates', latitude: -33.9185, longitude: 150.8199 },
    areaServed: ['Austral', ...locations.map((l) => l.name)],
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '15:00', closes: '20:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: '08:00', closes: '18:00' },
    ],
    aggregateRating: { '@type': 'AggregateRating', ratingValue: '5', reviewCount: String(REVIEW_COUNT) },
  }
}

function faqNode(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
}

function breadcrumbNode(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  }
}

const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes })

export function homeSeo() {
  return {
    title: 'Simplex Tuition — One-on-One Maths & English Tutoring, Austral',
    description: 'One-on-one maths and English tutoring in Austral and nearby suburbs, Kindergarten to Year 12. Same tutor every week, at our space or in your home. Book a free first lesson.',
    canonical: `${ORIGIN}/`,
    // Link previews (WhatsApp, Facebook) lead with the promise, not the keywords.
    ogTitle: 'Simplex Tuition — Keep them on track',
    ogDescription: 'One-on-one maths and English tutoring in Austral, K–12. Same tutor every week. Your first lesson is free.',
    jsonLd: graph(
      { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: 'Simplex Tuition', inLanguage: 'en-AU' },
      businessNode(),
      faqNode(FAQS),
    ),
  }
}

export function hubSeo() {
  const canonical = `${ORIGIN}/tutoring`
  return {
    title: 'Maths & English Tutoring in South-West Sydney | Simplex Tuition',
    description: 'One-on-one maths and English tutoring across south-west Sydney: Austral, Leppington, Edmondson Park, Carnes Hill, Prestons, Liverpool and more. At our Austral space or in your home. Free first lesson.',
    canonical,
    jsonLd: graph(
      businessNode(),
      breadcrumbNode([['Home', `${ORIGIN}/`], ['Tutoring', canonical]]),
      {
        '@type': 'ItemList',
        itemListElement: locations.map((l, i) => ({
          '@type': 'ListItem', position: i + 1, name: `Tutoring in ${l.name}`, url: `${ORIGIN}/tutoring/${l.slug}`,
        })),
      },
    ),
  }
}

export function locationSeo(loc) {
  const canonical = `${ORIGIN}/tutoring/${loc.slug}`
  return {
    title: `Maths & English Tutoring in ${loc.name} | Simplex Tuition`,
    description: `One-on-one maths and English tutoring in ${loc.name} (${loc.postcode}), Kindergarten to Year 12. Same tutor every week, at our Austral space or in your home. Free first lesson — call ${PHONE_DISPLAY}.`,
    canonical,
    jsonLd: graph(
      businessNode(),
      breadcrumbNode([['Home', `${ORIGIN}/`], ['Tutoring', `${ORIGIN}/tutoring`], [loc.name, canonical]]),
      faqNode(locationFaqs(loc)),
    ),
  }
}

// Where the content leads: the page that gives the maths skills map in exchange for an email.
export function mapLandingSeo() {
  const canonical = `${ORIGIN}${MAP_PATH}`
  return {
    title: 'What Your Child Should Know in Maths, Year by Year | Free NSW Skills Map',
    description: 'Every maths skill from Kindergarten to Year 12 on one free map, in plain words. Tap a skill to see the earlier skills it depends on. Follows the NSW syllabus. By Simplex Tuition, Austral.',
    canonical,
    ogTitle: 'What your child should know in maths, year by year',
    ogDescription: 'The whole of school maths on one free map, in plain words. See the roots of whatever your child is working on.',
    jsonLd: graph(
      businessNode(),
      breadcrumbNode([['Home', `${ORIGIN}/`], ['Maths skills map', canonical]]),
    ),
  }
}

// Where the Groundwork direct-offer ad lands: the free one-hour maths check.
export function groundworkSeo() {
  const canonical = `${ORIGIN}${GROUNDWORK_PATH}`
  return {
    title: 'Free Maths Diagnostic for Kids Who Are Behind | Simplex Tuition, Austral',
    description: 'Your child is not bad at maths. They have gaps from younger years that no one looked at. A free one-hour diagnostic finds them, in your home around Austral, Leppington and Edmondson Park, or at our Austral space.',
    canonical,
    ogTitle: 'Your child is not bad at maths. They have gaps from younger years that no one looked at.',
    ogDescription: 'Book a free diagnostic and we will find them. One hour, in your home. You watch on your phone. You keep the results, even if you do not book us.',
    jsonLd: graph(
      businessNode(),
      breadcrumbNode([['Home', `${ORIGIN}/`], ['Free maths diagnostic', canonical]]),
      faqNode(GROUNDWORK.faqs),
    ),
  }
}

// The map itself is what the email is exchanged for, so it stays out of the index.
export function chainSeo() {
  return {
    title: 'The Maths Skills Map | Simplex Tuition',
    description: 'The maths skills map from Simplex Tuition: every maths skill from Kindergarten to Year 12, and what each one depends on.',
    robots: NOINDEX,
  }
}

// After the Meta instant form: a parent who has already given her number. Not for search.
export function whatHappensNextSeo() {
  return {
    title: 'How Groundwork works | Simplex Tuition',
    description: 'The whole Groundwork maths program, explained: the skills map, what the free diagnostic does step by step, and what the lessons look like if you join.',
    robots: NOINDEX,
  }
}

// Linked from every footer and from our Meta app. Reachable by anyone, but not a page to rank.
export function privacySeo() {
  return {
    title: 'Privacy policy | Simplex Tuition',
    description: 'What Simplex Tuition collects about you and your child, why, who else handles it, and how to see it, correct it or have it deleted.',
    robots: NOINDEX,
  }
}

// Where the cold "next year's maths" Facebook ad lands. Paid traffic only, so not for search.
export function nextYearSeo() {
  return {
    title: 'K–12 Maths Tutoring for Next Year | Simplex Tuition, Austral',
    description: 'Worried next year’s maths will be too hard for your child? Tell us a little about them and we will call you for a short, friendly chat. One-on-one tutoring in Austral and nearby.',
    ogTitle: 'Help your child go from “I can’t do maths” to teaching their friends.',
    robots: NOINDEX,
  }
}

// Where the cold "See how we teach" Facebook ad lands. Paid traffic only, so not for search.
export function howWeTeachSeo() {
  return {
    title: 'The 4 Steps We Use to Teach Maths | Simplex Tuition, Austral',
    description: 'How Simplex Tuition teaches maths, in four steps: we check the skills from earlier years, find the few that are missing, and teach those first. One-on-one in Austral. The first lesson is free.',
    ogTitle: 'The 4 steps we use to teach the maths your child missed.',
    robots: NOINDEX,
  }
}

// Reached only from a line at the foot of the owner's emails. Not for search, not in the sitemap.
export function freeDiagnosticSeo() {
  return {
    title: 'Book the Free Maths Diagnostic | Simplex Tuition, Austral',
    description: 'Find out exactly where your child stands in maths. One free hour with a Simplex tutor, skill by skill, and a one-page summary to keep. Pick your own day and time.',
    ogTitle: 'Find out exactly where your child stands in maths.',
    robots: NOINDEX,
  }
}

export function thankYouSeo() {
  return {
    title: 'Thanks — we’ll call you within 24 hours | Simplex Tuition',
    description: 'Thanks for booking a free first lesson with Simplex Tuition. We’ll call you within 24 hours to find a time.',
    robots: NOINDEX,
  }
}

export function notFoundSeo() {
  return {
    title: 'Page not found | Simplex Tuition',
    description: 'That page doesn’t exist. Head back to Simplex Tuition for one-on-one maths and English tutoring in Austral and nearby suburbs.',
    robots: NOINDEX,
  }
}

// Every path the build writes to static HTML, and the subset worth indexing.
export const INDEXABLE_PATHS = ['/', '/tutoring', ...locations.map((l) => `/tutoring/${l.slug}`), MAP_PATH, GROUNDWORK_PATH]
// The map page is prerendered (every route needs its own file on Vercel) but not indexed.
export const PRERENDER_PATHS = [...INDEXABLE_PATHS, CHAIN_PATH, '/thank-you', WHAT_HAPPENS_NEXT_PATH, PRIVACY_PATH, NEXT_YEAR_PATH, HOW_WE_TEACH_PATH, FREE_DIAGNOSTIC_PATH]

export function seoForPath(path) {
  if (path === '/') return homeSeo()
  if (path === '/tutoring') return hubSeo()
  if (path === MAP_PATH) return mapLandingSeo()
  if (path === CHAIN_PATH) return chainSeo()
  if (path === GROUNDWORK_PATH) return groundworkSeo()
  if (path === '/thank-you') return thankYouSeo()
  if (path === WHAT_HAPPENS_NEXT_PATH) return whatHappensNextSeo()
  if (path === PRIVACY_PATH) return privacySeo()
  if (path === NEXT_YEAR_PATH) return nextYearSeo()
  if (path === HOW_WE_TEACH_PATH) return howWeTeachSeo()
  if (path === FREE_DIAGNOSTIC_PATH) return freeDiagnosticSeo()
  const suburb = path.match(/^\/tutoring\/([^/]+)$/)
  const loc = suburb && getLocation(suburb[1])
  return loc ? locationSeo(loc) : notFoundSeo()
}

export function sitemapXml(lastmod) {
  const urls = INDEXABLE_PATHS.map((p) => `  <url>\n    <loc>${ORIGIN}${p}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}
