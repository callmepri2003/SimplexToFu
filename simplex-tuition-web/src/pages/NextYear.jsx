import Header from '../components/Header'
import Footer from '../components/Footer'
import NextYearForm from '../components/NextYearForm'
import Reviews from '../components/sections/Reviews'
import LessonPhotos from '../components/sections/LessonPhotos'
import Tutors from '../components/sections/Tutors'
import OneOnOne from '../components/sections/OneOnOne'
import FAQ from '../components/sections/FAQ'
import { ArrowRight, Stars } from '../components/icons'
import { FAQS, REVIEW_COUNT } from '../data/content'
import { NEXT_YEAR as COPY } from '../data/nextYearCopy'
import { trackEvent } from '../hooks/useAnalytics'
import { useSeo } from '../hooks/useSeo'
import { nextYearSeo } from '../seo/pages'
import '../styles/groundwork.css'
import '../styles/next-year.css'

const SEO = nextYearSeo()
const FAQ_ITEMS = COPY.faqQuestions
  .map((q) => FAQS.find((f) => f.q === q))
  .filter(Boolean)
  .map((f) => (COPY.faqAnswers[f.q] ? { ...f, a: COPY.faqAnswers[f.q] } : f))

// The video sales letter. Until COPY.vsl.src is set, a poster card with a play button holds its
// place, so the layout is final before the video exists.
function Vsl() {
  const v = COPY.vsl
  if (v.src) {
    return (
      <figure className="ny-vsl" data-cy="ny-vsl">
        <video className="ny-vsl-frame" src={v.src} poster={v.poster || undefined} controls playsInline preload="metadata"
          onPlay={() => trackEvent('video_played', { location: 'next-year-hero' })} />
      </figure>
    )
  }
  return (
    <figure className="ny-vsl" data-cy="ny-vsl">
      <div className="ny-vsl-frame ny-vsl-placeholder">
        <button type="button" className="gw-play ny-play" aria-label={`${v.title}, ${v.note}. ${v.placeholder}.`}
          onClick={() => trackEvent('video_clicked', { location: 'next-year-hero' })}>
          <span aria-hidden="true">▶</span>
        </button>
        <span className="ny-vsl-soon">{v.placeholder}</span>
      </div>
      <figcaption><strong>{v.title}</strong><span>{v.note}</span></figcaption>
    </figure>
  )
}

// Where the cold "next year's maths" ad lands. The ask comes first: headline, video, the
// mechanism in one line, and the form beside it (laptop) or right under it (phone). Everything
// below is the trust a stranger needs before leaving her number, and it ends by sending her
// back up to the form. One form, one ask, no price.
export default function NextYear() {
  useSeo(SEO)
  const toForm = (location) => () => trackEvent('cta_clicked', { location })

  return (
    <>
      <Header minimal />
      <main className="gw ny" data-cy="next-year-page">

        <section className="hero ny-hero" id="book" data-cy="ny-hero">
          <div className="wrap ny-hero-wrap">
            <div className="ny-hero-copy">
              <p className="eyebrow">{COPY.hero.eyebrow}</p>
              <h1 data-cy="hero-headline">{COPY.hero.h1[0]}<span className="hl">{COPY.hero.h1[1]}</span>{COPY.hero.h1[2]}</h1>
              {/* Hidden until the video is filmed (owner, Dec 2026): set vsl.src in nextYearCopy.js and it shows. */}
              {COPY.vsl.src && <Vsl />}
              <p className="hero-sub">{COPY.hero.sub}</p>
              <p className="ny-stars"><Stars /> <span>{COPY.trust.reviewsNote(REVIEW_COUNT)}</span></p>
            </div>
            <NextYearForm location="next-year" />
          </div>
          <div className="wrap">
            <div className="ny-flow" data-cy="ny-flow">
              <h2 className="ny-flow-h">{COPY.flow.h}</h2>
              <ol className="ny-flow-steps">
                {COPY.flow.steps.map((s, i) => (
                  <li key={s.title} className={i === COPY.flow.steps.length - 1 ? 'ny-flow-end' : undefined}>
                    <span className="ny-flow-num" aria-hidden="true">{i + 1}</span>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <Reviews />

        <section className="block ny-how" data-cy="ny-how">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{COPY.how.eyebrow}</p>
              <h2>{COPY.how.h2}</h2>
            </div>
            <ol className="gw-steps">
              {COPY.how.steps.map((s, i) => (
                <li className="gw-step-item" key={s.title}>
                  <span className="step-num" aria-hidden="true">{i + 1}</span>
                  <div><h3>{s.title}</h3><p>{s.body}</p></div>
                </li>
              ))}
            </ol>
            <p className="margin-note ny-margin">{COPY.how.marginNote}</p>
          </div>
        </section>

        <LessonPhotos showConsent={false} />
        <Tutors />
        <OneOnOne />
        <FAQ title={COPY.faqTitle} items={FAQ_ITEMS} />

        <section className="block final ny-final" data-cy="ny-final">
          <div className="wrap ny-final-wrap">
            <h2>{COPY.final.h2}</h2>
            <p>{COPY.final.body}</p>
            <a className="btn btn-primary ny-final-btn" href="#book" onClick={toForm('ny-final')} data-cy="ny-final-cta">{COPY.final.cta} <ArrowRight /></a>
            <p className="ny-final-note">{COPY.final.note}</p>
          </div>
        </section>

      </main>
      <Footer minimal />
    </>
  )
}
