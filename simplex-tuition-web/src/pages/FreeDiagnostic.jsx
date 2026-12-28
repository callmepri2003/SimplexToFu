import Header from '../components/Header'
import Footer from '../components/Footer'
import GroundworkBooking from '../components/GroundworkBooking'
import { FREE_DIAGNOSTIC_FLOW } from '../components/bookingFlows'
import { Stars } from '../components/icons'
import { REVIEWS, REVIEW_COUNT } from '../data/content'
import { FREE_DIAGNOSTIC as COPY } from '../data/freeDiagnosticCopy'
import { trackEvent } from '../hooks/useAnalytics'
import { useSeo } from '../hooks/useSeo'
import { freeDiagnosticSeo } from '../seo/pages'
import '../styles/groundwork.css'
import '../styles/free-diagnostic.css'

const SEO = freeDiagnosticSeo()
// Public Google reviews the site already shows, word for word.
const PROOF = COPY.who.reviewsMatching.map((re) => REVIEWS.find((r) => re.test(r.quote))).filter(Boolean)

// Where the line at the foot of the owner's emails leads. She knows the price and she knows Pri,
// so the page is short and has one job: pick a day and a time for the free maths diagnostic.
// Order: say it, what happens in the hour, who teaches, her three questions, the calendar.
export default function FreeDiagnostic() {
  useSeo(SEO)
  const cta = (location) => () => trackEvent('cta_clicked', { location })
  const v = COPY.vsl

  return (
    <>
      <Header minimal />
      <main className="fd" data-cy="free-diagnostic-page">

        <section className={`hero fd-hero${v.src ? ' has-vsl' : ''}`} id="top" data-cy="fd-hero">
          <div className="wrap fd-hero-grid">
            <div className="fd-hero-copy">
              <p className="eyebrow">{COPY.hero.eyebrow}</p>
              <h1 data-cy="hero-headline">{COPY.hero.h1[0]}<span className="hl">{COPY.hero.h1[1]}</span>{COPY.hero.h1[2]}</h1>
              <p className="hero-sub">{COPY.hero.sub}</p>
              <div className="gw-cta-row">
                <a className="btn btn-primary" href="#book" onClick={cta('fd-hero')} data-cy="fd-cta-hero">{COPY.hero.cta}</a>
                <span className="gw-cta-note">{COPY.hero.ctaNote}</span>
              </div>
            </div>
            {/* Only once there is a video. It waits to be played: no autoplay, with or without sound. */}
            {v.src && (
              <figure className="fd-vsl" data-cy="fd-vsl">
                <video className="fd-vsl-frame" src={v.src} poster={v.poster || undefined} controls playsInline preload="metadata" aria-label={v.title}
                  onPlay={() => trackEvent('video_played', { location: 'free-diagnostic' })} />
              </figure>
            )}
          </div>
        </section>

        <section className="block fd-hour" data-cy="fd-hour">
          <div className="wrap">
            <h2 className="fd-h2">{COPY.hour.h2}</h2>
            <ol className="fd-steps">
              {COPY.hour.steps.map((s, i) => (
                <li key={s}><span className="step-num" aria-hidden="true">{i + 1}</span><p>{s}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="block fd-who" data-cy="fd-who">
          <div className="wrap fd-who-grid">
            <div className="fd-who-copy">
              <h2 className="fd-h2">{COPY.who.h2}</h2>
              <p>{COPY.who.body}</p>
              <p className="fd-rating" data-cy="fd-rating"><Stars /> <span>{COPY.who.reviewsNote(REVIEW_COUNT)}</span></p>
            </div>
            <div className="fd-reviews">
              {PROOF.map((r) => (
                <figure className="review" key={r.quote}>
                  <blockquote>“{r.quote}”</blockquote>
                  <figcaption><strong>{r.who}</strong><span>{r.detail}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="block fd-questions" data-cy="fd-questions">
          <div className="wrap">
            <h2 className="fd-h2">{COPY.questions.h2}</h2>
            <dl className="fd-qa">
              {COPY.questions.list.map((x) => (
                <div key={x.q}><dt>{x.q}</dt><dd>{x.a}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section className="block final gw-final" id="book" data-cy="fd-book">
          <div className="wrap gw-final-wrap">
            <div className="gw-final-head">
              <h2>{COPY.book.h2}</h2>
              <p>{COPY.book.sub}</p>
            </div>
            <GroundworkBooking location="free-diagnostic" flow={FREE_DIAGNOSTIC_FLOW} />
            <p className="gw-privacy">{COPY.book.privacy}</p>
          </div>
        </section>

      </main>
      <Footer minimal />
    </>
  )
}
