import Header from '../components/Header'
import Footer from '../components/Footer'
import HowWeTeachCard from '../components/HowWeTeachCard'
import Reviews from '../components/sections/Reviews'
import LessonPhotos from '../components/sections/LessonPhotos'
import FAQ from '../components/sections/FAQ'
import { ArrowRight, Stars } from '../components/icons'
import { FAQS, REVIEW_COUNT } from '../data/content'
import { HOW_WE_TEACH as COPY } from '../data/howWeTeachCopy'
import { trackEvent } from '../hooks/useAnalytics'
import { useSeo } from '../hooks/useSeo'
import { howWeTeachSeo } from '../seo/pages'
import '../styles/groundwork.css'
import '../styles/next-year.css'
import '../styles/how-we-teach.css'

const SEO = howWeTeachSeo()
const FAQ_ITEMS = COPY.faqQuestions.map((q) => FAQS.find((f) => f.q === q)).filter(Boolean)

// Where the cold "See how we teach" ad lands. The ad promises the four steps, so they are the
// first screen, with the free first lesson and one button. Then one question, then name and
// number. Everything below the card is the trust a stranger needs before leaving her number,
// and it ends by sending her back up to the card. One ask, no price.
export default function HowWeTeach() {
  useSeo(SEO)
  // Back up to the card without changing the address: the address holds the card's screen, and a
  // parent part-way through must find it as she left it.
  const toCard = (e) => {
    e.preventDefault()
    trackEvent('cta_clicked', { location: 'how-we-teach-final' })
    document.getElementById('book')?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <Header minimal />
      <main className="gw ny hwt" data-cy="how-we-teach-page">

        <section className="hero hwt-hero" id="book" data-cy="hwt-hero">
          <div className="wrap hwt-wrap">
            <p className="eyebrow hwt-eyebrow"><span>{COPY.steps.eyebrow}</span><span className="hwt-stars"><Stars /> {COPY.trust.reviewsNote(REVIEW_COUNT)}</span></p>
            <h1 data-cy="hero-headline">{COPY.steps.h1[0]}<span className="hl">{COPY.steps.h1[1]}</span>{COPY.steps.h1[2]}</h1>
            <HowWeTeachCard location="how-we-teach" />
          </div>
        </section>

        <Reviews />
        <LessonPhotos showConsent={false} />
        <FAQ title={COPY.faqTitle} items={FAQ_ITEMS} />

        <section className="block final ny-final" data-cy="hwt-final">
          <div className="wrap ny-final-wrap">
            <h2>{COPY.final.h2}</h2>
            <p>{COPY.final.body}</p>
            <a className="btn btn-primary ny-final-btn" href="#book" onClick={toCard} data-cy="hwt-final-cta">{COPY.final.cta} <ArrowRight /></a>
            <p className="ny-final-note">{COPY.final.note}</p>
          </div>
        </section>

      </main>
      <Footer minimal />
    </>
  )
}
