const MOBILE = { viewportWidth: 390, viewportHeight: 844 }
const PAGE = '/free-diagnostic'
const DESK = 'https://desk.simplextuition.com.au/api/v1/enquiries/website'
// Every field Desk takes on a Groundwork booking today. Anything else and Desk refuses the lot.
const DESK_FIELDS = ['form', 'name', 'phone', 'email', 'year', 'concern', 'stuckOn', 'channel', 'channelDetail', 'firstChannelDetail', 'page', 'place', 'suburb', 'trap', 'child', 'slotStart', 'where', 'address']

const stubBooking = (check = () => {}) => cy.intercept('POST', '**/formspree.io/**', (req) => {
  check(req.body)
  req.reply({ statusCode: 200, body: { ok: true } })
}).as('booking')

const stubDesk = (check = () => {}) => cy.intercept('POST', DESK, (req) => {
  check(JSON.parse(req.body))
  req.reply({ statusCode: 200, body: { received: true } })
}).as('toDesk')

const spyOnPixels = () => cy.window().then((win) => {
  win.fbq = cy.stub().as('fbq')
  win.gtag = cy.stub().as('gtag')
})

// Year, child's name, then where: the three screens before the calendar.
const answerToWhere = () => {
  cy.get('[data-cy="fd-cta-hero"]').click()
  cy.get('[data-cy="gw-step-year"] [data-cy="gw-next"]').should('be.disabled')
  cy.get('[data-cy="gw-year-year-6"]').click()
  cy.get('[data-cy="gw-step-year"] [data-cy="gw-next"]').click()
  cy.get('[data-cy="gw-child"]').type('Yusuf')
  cy.get('[data-cy="gw-step-child"] [data-cy="gw-next"]').click()
  cy.get('[data-cy="gw-step-where"]').should('exist')
}

const pickDayAndTime = () => {
  cy.get('[data-cy="gw-step-when"] [data-cy="gw-next"]').should('be.disabled')
  cy.get('[data-cy="gw-days"] .gw-day:not(:disabled)').eq(2).click()
  cy.get('[data-cy="gw-time"]:not(:disabled)').first().click()
  cy.get('[data-cy="gw-step-when"] [data-cy="gw-next"]').click()
}

describe('Free maths diagnostic — a parent who tapped the line at the foot of an email', MOBILE, () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.visit(`${PAGE}?e=3`)
  })

  it('says it plainly in the first screen, with one button and no form there, and never scrolls sideways', () => {
    cy.get('[data-cy="hero-headline"]').should('be.visible').and('contain', 'exactly where your child stands in maths')
    cy.get('[data-cy="fd-cta-hero"]').should('contain', 'Book the free diagnostic').and('have.attr', 'href', '#book').then(($b) => {
      expect($b[0].getBoundingClientRect().bottom, 'the button is in the first screen').to.be.at.most(844)
    })
    cy.get('[data-cy="fd-hero"] form').should('not.exist')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390))
  })

  it('draws nothing for the video until there is one', () => {
    cy.get('[data-cy="fd-vsl"]').should('not.exist')
    cy.get('main video').should('not.exist')
    cy.get('[data-cy="fd-hero"]').should('not.have.class', 'has-vsl')
  })

  it('follows the brand rules: one highlighter swipe in the h1, headings that are sentences, no price, no "trial"', () => {
    cy.get('main .hl').should('have.length', 1)
    cy.get('h1 .hl').should('have.text', 'exactly where')
    cy.get('h1').invoke('text').should('not.contain', '?')
    cy.get('main h2').should('have.length', 4).each(($h) => expect($h.text()).to.match(/\.$/))
    cy.get('main').invoke('text').should('not.match', /\$/).and('not.match', /\btrial\b/i).and('not.match', /tablet|7 days/i)
    cy.get('header a[href^="tel:"]').should('not.exist')
  })

  it('is short: the hour in three steps, who teaches, three questions shown open, then the booking', () => {
    ;['fd-hero', 'fd-hour', 'fd-who', 'fd-questions', 'fd-book'].forEach((s) => cy.get(`[data-cy="${s}"]`).should('exist'))
    cy.get('[data-cy="fd-hour"] li').should('have.length', 3)
    cy.get('[data-cy="fd-hour"]').should('contain', 'skill by skill').and('contain', 'one-page summary')
    cy.get('[data-cy="fd-who"]').should('contain', 'I am Pri.').and('contain', 'ATAR of 95 or higher').and('contain', 'Every tutor has a Working With Children Check.')
    cy.get('[data-cy="fd-rating"]').should('contain', '5.0 from 13 Google reviews')
    cy.get('[data-cy="fd-who"] .review').should('have.length', 2)
    cy.get('[data-cy="fd-questions"] dt').should('have.length', 3)
    cy.get('[data-cy="fd-questions"] dd').first().should('be.visible').and('contain', 'first lesson with us')
    cy.get('#book [data-cy="groundwork-booking"]').should('exist')
  })

  it('books a day and a time, counts it as a booking and not a second lead, and tells Desk in words Desk already takes', () => {
    stubBooking((body) => {
      expect(body).to.include({
        offer: 'free-diagnostic', form_location: 'free-diagnostic', yearLevel: 'Year 6', child: 'Yusuf', name: 'Nadia', phone: '0400000000',
        where: 'In our home', address: '12 Example Street, Austral', email: '',
        utm_source: 'email', utm_medium: 'sequence', utm_campaign: 'school-knows', utm_content: 'email-3',
        channel: 'Other', channel_detail: 'Email (school-knows · email-3)', landing_page: '/free-diagnostic?e=3',
      })
      expect(body.slot_start).to.match(/^\d{4}-\d{2}-\d{2}T\d{2}:00:00[+-]\d{2}:\d{2}$/)
      expect(body.slot_label).to.match(/^(Mon|Tue|Wed|Thu|Fri|Sat) \d{1,2} \w{3}, \d{1,2}:00[ap]m$/)
      expect(body._subject).to.contain('free maths diagnostic')
    })
    stubDesk((sent) => {
      expect(sent).to.include({
        form: 'groundwork', name: 'Nadia', phone: '0400000000', email: '', child: 'Yusuf', year: 'Year 6',
        where: 'home', address: '12 Example Street, Austral',
        page: '/free-diagnostic', place: 'free-diagnostic', channel: 'Other', channelDetail: 'Email (school-knows · email-3)',
        concern: 'Free maths diagnostic (free-diagnostic) · email-3 · In our home', trap: '',
      })
      expect(sent.slotStart).to.match(/^\d{4}-\d{2}-\d{2}T\d{2}:00:00[+-]\d{2}:\d{2}$/)
      expect(Object.keys(sent).filter((k) => !DESK_FIELDS.includes(k)), 'nothing Desk does not know').to.deep.equal([])
    })
    spyOnPixels()

    answerToWhere()
    // Three places. Home is asked for an address; ours shows where we are.
    cy.get('[data-cy="gw-step-where"] .gw-opt').should('have.length', 3)
    cy.get('[data-cy="gw-where-centre"]').click()
    cy.get('[data-cy="gw-centre-address"]').should('contain', '27 Carnamah Rd')
    cy.get('[data-cy="gw-address"]').should('not.exist')
    cy.get('[data-cy="gw-where-home"]').click()
    cy.get('[data-cy="gw-address"]').type('12 Example Street, Austral')
    cy.get('[data-cy="gw-step-where"] [data-cy="gw-next"]').click()
    // The calendar: two weeks of days from tomorrow, no Sundays, then the hours on the chosen day.
    cy.get('[data-cy="gw-step-when"]').contains('Yusuf’s diagnostic')
    cy.get('[data-cy="gw-days"] .gw-day').should('have.length.at.least', 11)
    cy.get('[data-cy="gw-days"] .gw-day').contains('small', 'Sun').should('not.exist')
    pickDayAndTime()
    // Last: her first name and her mobile, for the confirmation text. No email, no call.
    cy.get('[data-cy="gw-step-contact"] input:visible').should('have.length', 2)
    cy.get('[data-cy="gw-email"]').should('not.exist')
    cy.get('[data-cy="gw-step-contact"]').should('contain', 'Your confirmation text goes to this number.')
    cy.get('[data-cy="gw-step-contact"]').invoke('text').should('not.match', /call/i)
    cy.get('[data-cy="gw-submit"]').invoke('text').should('match', /^Book (Mon|Tue|Wed|Thu|Fri|Sat) \d{1,2} \w{3}, \d{1,2}:00[ap]m/)
    cy.get('[data-cy="gw-parent"]').type('Nadia')
    cy.get('[data-cy="gw-phone"]').type('0400000000')
    cy.get('@fbq').should('not.have.been.calledWith', 'track', 'Schedule') // nothing is counted on a tap
    cy.get('[data-cy="gw-submit"]').click()
    cy.wait('@booking')
    cy.wait('@toDesk')

    cy.location('pathname').should('eq', '/thank-you')
    cy.get('[data-cy="thank-you-page"] h1').should('contain', 'Yusuf’s free maths diagnostic is booked.')
    cy.get('[data-cy="thank-you-when"]').invoke('text').should('match', /\d{1,2}:00[ap]m/)
    cy.get('[data-cy="thank-you-where"]').should('contain', '12 Example Street')
    cy.get('[data-cy="thank-you-next"]').should('contain', 'Pri will text you to confirm.').and('contain', 'last school report')
    cy.get('[data-cy="thank-you-page"]').invoke('text').should('not.match', /on its way|automatic|instant/i)
    cy.get('[data-cy="thank-you-page"]').invoke('text').should('not.match', /call you/i)
    cy.get('@fbq').should('have.been.calledWith', 'track', 'Schedule')
    cy.get('@fbq').should('not.have.been.calledWith', 'track', 'Lead')
    cy.get('@gtag').should('have.been.calledWith', 'event', 'qualify_lead', Cypress.sinon.match({ offer: 'free-diagnostic', location: 'free-diagnostic' }))
  })

  it('an online booking reaches Desk as one of the two places it knows, with "online" where the address goes', () => {
    stubBooking((body) => expect(body).to.include({ where: 'Online (from their home)', address: 'Online (video call)' }))
    stubDesk((sent) => {
      expect(sent).to.include({ form: 'groundwork', where: 'home', address: 'Online (video call)' })
      expect(sent.concern).to.contain('Online')
    })
    answerToWhere()
    cy.get('[data-cy="gw-where-online"]').click()
    cy.get('[data-cy="gw-address"]').should('not.exist')
    cy.get('[data-cy="gw-online-address"]').should('contain', 'video call')
    cy.get('[data-cy="gw-step-where"] [data-cy="gw-next"]').click()
    pickDayAndTime()
    cy.get('[data-cy="gw-parent"]').type('Nadia')
    cy.get('[data-cy="gw-phone"]').type('0400000000')
    cy.get('[data-cy="gw-submit"]').click()
    cy.wait('@booking')
    cy.wait('@toDesk')
    cy.get('[data-cy="thank-you-where"]').should('contain', 'Online, by video call')
  })

  it('lets her go back without losing what she picked or typed', () => {
    answerToWhere()
    cy.get('[data-cy="gw-where-centre"]').click()
    cy.get('[data-cy="gw-step-where"] [data-cy="gw-next"]').click()
    pickDayAndTime()
    cy.get('[data-cy="gw-parent"]').type('Nadia')
    cy.get('[data-cy="gw-step-contact"] .gw-back').click()
    cy.get('[data-cy="gw-time"][aria-pressed="true"]').should('have.length', 1)
    cy.get('[data-cy="gw-step-when"] .gw-back').click()
    cy.get('[data-cy="gw-where-centre"]').should('have.attr', 'aria-pressed', 'true')
    cy.get('[data-cy="gw-step-where"] .gw-back').click()
    cy.get('[data-cy="gw-child"]').should('have.value', 'Yusuf')
  })

  it('says so, keeps her answers and counts nothing when the booking could not be sent', () => {
    cy.stubFormspreeFailure() // and Desk does not answer (cypress/support/e2e.js)
    spyOnPixels()
    answerToWhere()
    cy.get('[data-cy="gw-where-centre"]').click()
    cy.get('[data-cy="gw-step-where"] [data-cy="gw-next"]').click()
    pickDayAndTime()
    cy.get('[data-cy="gw-parent"]').type('Nadia')
    cy.get('[data-cy="gw-phone"]').type('0400000000')
    cy.get('[data-cy="gw-submit"]').click()
    cy.get('[data-cy="form-error"]').should('contain', 'reply to my email')
    cy.location('pathname').should('eq', PAGE)
    cy.get('[data-cy="gw-parent"]').should('have.value', 'Nadia')
    cy.get('[data-cy="gw-submit"]').should('not.be.disabled')
    cy.get('@fbq').should('not.have.been.calledWith', 'track', 'Schedule')
    cy.get('@gtag').should('not.have.been.calledWith', 'event', 'qualify_lead')
  })
})

describe('Free maths diagnostic — which email she came from', MOBILE, () => {
  const book = () => {
    answerToWhere()
    cy.get('[data-cy="gw-where-centre"]').click()
    cy.get('[data-cy="gw-step-where"] [data-cy="gw-next"]').click()
    pickDayAndTime()
    cy.get('[data-cy="gw-parent"]').type('Nadia')
    cy.get('[data-cy="gw-phone"]').type('0400000000')
    cy.get('[data-cy="gw-submit"]').click()
    cy.wait('@booking')
  }

  it('the pricing email is ?e=p', () => {
    stubBooking((body) => expect(body).to.include({ utm_source: 'email', utm_medium: 'sequence', utm_campaign: 'school-knows', utm_content: 'email-p' }))
    cy.clearLocalStorage()
    cy.visit(`${PAGE}?e=p`)
    book()
  })

  it('real tags on the link win over ?e', () => {
    stubBooking((body) => expect(body).to.include({ utm_source: 'facebook', utm_medium: 'paid', utm_content: 'ad-9', channel: 'Facebook' }))
    cy.clearLocalStorage()
    cy.visit(`${PAGE}?e=3&utm_source=facebook&utm_medium=paid&utm_campaign=x&utm_content=ad-9`)
    book()
  })
})

describe('Free maths diagnostic — on a laptop', { viewportWidth: 1366, viewportHeight: 800 }, () => {
  it('uses the width: the button on the first screen, the three steps and the three questions side by side', () => {
    cy.visit(`${PAGE}?e=3`)
    cy.get('[data-cy="fd-cta-hero"]').then(($b) => expect($b[0].getBoundingClientRect().bottom).to.be.at.most(800))
    const sideBySide = (selector) => cy.get(selector).then(($items) => {
      const tops = [...$items].map((el) => Math.round(el.getBoundingClientRect().top))
      const lefts = [...$items].map((el) => Math.round(el.getBoundingClientRect().left))
      expect(new Set(tops).size, `${selector} share one row`).to.equal(1)
      expect(new Set(lefts).size, `${selector} sit in three columns`).to.equal(3)
    })
    sideBySide('[data-cy="fd-hour"] li')
    sideBySide('[data-cy="fd-questions"] dl > div')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(1366))
  })
})
