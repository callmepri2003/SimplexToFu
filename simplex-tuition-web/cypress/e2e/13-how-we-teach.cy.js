const MOBILE = { viewportWidth: 390, viewportHeight: 844 }
const PAGE = '/how-we-teach'

describe('How we teach landing — a parent who tapped "See details" on the ad a moment ago', MOBILE, () => {
  beforeEach(() => cy.visit(PAGE))

  it('opens on the headline, then the four steps (in writing until the video is filmed), and never scrolls sideways', () => {
    cy.get('[data-cy="hero-headline"]').should('be.visible').and('contain', '4 steps')
    cy.get('[data-cy="hwt-vsl"]').should('not.exist') // no "coming soon" box: the steps hold its place
    cy.get('[data-cy="hwt-steps"] > li').should('have.length', 4)
    cy.get('[data-cy="hwt-steps"]').should('contain', 'free first lesson').and('contain', 'one-on-one')
    cy.get('[data-cy="hwt-form"]').then(($f) => {
      expect($f[0].getBoundingClientRect().top, 'the form starts by the second screen').to.be.below(844 * 2)
    })
    cy.get('[data-cy="hwt-steps"] > li').first().then(($f) => {
      expect($f[0].getBoundingClientRect().top, 'the first step starts in the first screen').to.be.below(844)
    })
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390))
  })

  it('has the one button at the bottom of the first screen, as a plain link to the form', () => {
    cy.get('[data-cy="hwt-start"]').should('be.visible').and('contain', 'Email me pricing')
      .and('have.prop', 'tagName', 'A').and('have.attr', 'href', '#email')
    cy.get('[data-cy="hwt-start"]').then(($b) => expect($b[0].getBoundingClientRect().bottom).to.be.at.most(844))
  })

  it('shows one button at a time: the bottom one goes once the form is on screen', () => {
    cy.get('[data-cy="hwt-form"]').scrollIntoView()
    cy.get('[data-cy="hwt-start"]').should('not.be.visible')
    cy.get('[data-cy="hwt-submit"]').should('be.visible')
  })

  it('follows the brand rules: one highlighter swipe in the h1, no question there, no price, no header phone', () => {
    cy.get('main .hl').should('have.length', 1)
    cy.get('h1 .hl').should('exist')
    cy.get('h1').invoke('text').should('not.contain', '?')
    cy.get('main').invoke('text').should('not.match', /\$\d/)
    cy.get('header a[href^="tel:"]').should('not.exist')
  })

  it('asks for one thing only, an email, and says there is no phone call', () => {
    cy.get('main form').should('have.length', 1)
    cy.get('[data-cy="hwt-form"] input:visible').should('have.length', 1)
    cy.get('[data-cy="hwt-email"]').should('have.attr', 'type', 'email').and('have.attr', 'autocomplete', 'email').and('not.be.focused')
    cy.get('[data-cy="hwt-form"] input[type="tel"]').should('not.exist')
    cy.get('[data-cy="hwt-form"]').should('contain', 'Get our prices by email.')
    cy.get('[data-cy="hwt-foot"]').should('contain', 'No phone call')
  })

  it('has the trust a stranger needs under the steps, and sends her to the form', () => {
    ;['reviews', 'faq', 'hwt-final'].forEach((s) => cy.get(`[data-cy="${s}"]`).should('exist'))
    cy.get('[data-cy="hwt-final-cta"]').should('have.attr', 'href', '#email')
    cy.get('#email').should('exist')
    cy.get('[data-cy="lesson-photos"]').should('not.exist')
    cy.get('[data-cy="faq"] details').should('have.length', 3)
  })

  it('the button takes her to the form with the cursor in the email field', () => {
    // Tapped where it sits on the first screen. (Cypress would otherwise scroll the page first,
    // which brings the form into view and, rightly, takes this button away.)
    cy.get('[data-cy="hwt-start"]').should('be.visible').click({ scrollBehavior: false })
    cy.get('[data-cy="hwt-email"]').should('be.focused')
    cy.get('[data-cy="hwt-submit"]').should('be.visible')
  })

  it('sends the email address to the team, counts it as a lead once received, and thanks her', () => {
    cy.stubFormspreeSuccess()
    let toDesk = 0
    cy.intercept('POST', 'https://desk.simplextuition.com.au/api/v1/enquiries/website', (req) => {
      toDesk += 1
      req.reply({ statusCode: 200, body: { received: true } })
    })
    cy.window().then((win) => {
      win.fbq = cy.stub().as('fbq')
    })
    cy.get('[data-cy="hwt-submit"]').click()
    cy.get('[data-cy="hwt-done"]').should('not.exist') // an email is required
    cy.get('[data-cy="hwt-email"]').type('nadia@example.com')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.wait('@formspreeSubmit').its('request.body').should((b) => {
      expect(b).to.include({ email: 'nadia@example.com', offer: 'how-we-teach-info', form_location: 'how-we-teach' })
      expect(b._subject).to.contain('nadia@example.com')
      expect(b).not.to.have.any.keys('phone', 'name')
    })
    cy.get('[data-cy="hwt-done"]').should('contain', 'prices within 24 hours').and('contain', '02 4601 5223')
    cy.get('[data-cy="hwt-done"] a[href^="tel:"]').should('exist')
    cy.get('[data-cy="hwt-start"]').should('not.be.visible') // the bottom button does not come back to ask again
    cy.get('@fbq').should('have.been.calledWith', 'track', 'Lead')
    cy.then(() => expect(toDesk, 'no number, so not one of Desk’s enquiries').to.equal(0))
  })

  it('a reload after sending shows the thanks again, never an empty form to send twice', () => {
    cy.stubFormspreeSuccess()
    cy.get('[data-cy="hwt-email"]').type('nadia@example.com')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.get('[data-cy="hwt-done"]').should('exist')
    cy.reload()
    cy.get('[data-cy="hwt-done"]').should('contain', 'within 24 hours')
    cy.get('[data-cy="hwt-form"]').should('not.exist')
  })

  it('says so, keeps her email and counts no lead when the form could not be sent', () => {
    cy.stubFormspreeFailure()
    cy.window().then((win) => {
      win.fbq = cy.stub().as('fbq')
    })
    cy.get('[data-cy="hwt-email"]').type('nadia@example.com')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.get('[data-cy="hwt-error"]').should('contain', '02 4601 5223')
    cy.get('[data-cy="hwt-done"]').should('not.exist')
    cy.get('[data-cy="hwt-email"]').should('have.value', 'nadia@example.com')
    cy.get('[data-cy="hwt-submit"]').should('not.be.disabled')
    cy.get('@fbq').should('not.have.been.calledWith', 'track', 'Lead')
  })
})

describe('How we teach landing — on a laptop', { viewportWidth: 1366, viewportHeight: 800 }, () => {
  it('headline across the top, the form on the left and the steps or video on the right, all on the first screen', () => {
    cy.visit(PAGE)
    cy.get('[data-cy="hwt-start"]').should('not.be.visible') // the phone's bottom button is not needed
    cy.get('[data-cy="hero-headline"]').then(($h) => {
      const h = $h[0].getBoundingClientRect()
      cy.get('[data-cy="hwt-form"]').then(($f) => {
        const f = $f[0].getBoundingClientRect()
        cy.get('[data-cy="hwt-steps"]').then(($s) => {
          const s = $s[0].getBoundingClientRect()
          expect(f.top, 'the form is under the headline').to.be.at.least(h.bottom)
          expect(s.top, 'so are the steps').to.be.at.least(h.bottom)
          expect(f.right, 'the form is to the left of the steps').to.be.at.most(s.left)
        })
      })
    })
    cy.get('[data-cy="hwt-email"]').then(($b) => expect($b[0].getBoundingClientRect().bottom, 'the email field is on the first screen').to.be.at.most(800))
  })
})
