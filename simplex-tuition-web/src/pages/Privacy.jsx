import Header from '../components/Header'
import Footer from '../components/Footer'
import { PHONE, PHONE_DISPLAY, TEXT_PHONE, TEXT_PHONE_DISPLAY } from '../data/content'
import { PRIVACY as COPY, PRIVACY_EMAIL } from '../data/privacyCopy'
import { useSeo } from '../hooks/useSeo'
import { privacySeo } from '../seo/pages'
import { trackPhone } from '../utils/contact'

const SEO = privacySeo()

// The privacy policy. Linked from every footer, and given to Meta as both the privacy policy and
// the data deletion instructions (/privacy#delete). A reading page: no form, no booking button.
export default function Privacy() {
  useSeo(SEO)

  return (
    <>
      <Header minimal />
      <main className="legal" data-cy="privacy-page">
        <div className="wrap legal-wrap">
          <p className="eyebrow">Privacy policy</p>
          <h1 data-cy="hero-headline">{COPY.h1[0]}<span className="hl">{COPY.h1[1]}</span></h1>
          <p className="legal-updated" data-cy="privacy-updated">{COPY.updated}</p>
          <p className="legal-intro">{COPY.intro}</p>

          {COPY.sections.map((s) => (
            <section key={s.id} id={s.id} data-cy={`privacy-${s.id}`}>
              <h2>{s.h2}</h2>
              {s.body?.map((p) => <p key={p}>{p}</p>)}
              {s.list && <ul>{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
              {s.after?.map((p) => <p key={p}>{p}</p>)}
            </section>
          ))}

          <section id="contact" data-cy="privacy-contact">
            <h2>{COPY.contact.h2}</h2>
            <p>{COPY.contact.body}</p>
            <ul>
              <li>{COPY.contact.emailLabel}: <a href={`mailto:${PRIVACY_EMAIL}`} data-cy="privacy-email">{PRIVACY_EMAIL}</a></li>
              <li>{COPY.contact.callLabel}: <a href={`tel:${PHONE}`} onClick={() => trackPhone('privacy')}>{PHONE_DISPLAY}</a></li>
              <li>{COPY.contact.textLabel}: <a href={`sms:${TEXT_PHONE}`}>{TEXT_PHONE_DISPLAY}</a></li>
            </ul>
          </section>
        </div>
      </main>
      <Footer minimal />
    </>
  )
}
