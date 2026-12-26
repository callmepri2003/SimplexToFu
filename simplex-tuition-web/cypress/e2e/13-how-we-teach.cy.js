const MOBILE = { viewportWidth: 390, viewportHeight: 844 }
const PAGE = '/how-we-teach'

describe('How we teach landing — a parent who tapped "See details" on the ad a moment ago', MOBILE, () => {
  beforeEach(() => cy.visit(PAGE))

  it('shows four fleshed-out steps, the free lesson, and keeps the one button on the first screen, with no sideways scroll', () => {
    cy.get('[data-cy="hero-headline"]').should('be.visible').and('contain', '4 steps')
    cy.get('[data-cy="hwt-steps"] > li').should('have.length', 4)
    cy.get('[data-cy="hwt-steps"] > li').each(($box) => cy.wrap($box).find('ul li').its('length').should('be.gte', 2))
    cy.get('[data-cy="hwt-steps"]').should('contain', '142 small skills').and('contain', 'follow the map back')
    cy.get('[data-cy="hwt-offer"]').should('contain', 'first lesson is free')
    cy.get('[data-cy="hwt-start"]').should('contain', 'free first lesson')
    cy.get('[data-cy="hwt-start"]').should('be.visible').then(($b) => {
      expect($b[0].getBoundingClientRect().bottom, 'the button is in the first screen').to.be.at.most(844)
    })
    cy.get('[data-cy="hwt-next"]').should('contain', 'One question')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390))
  })

  it('follows the brand rules: one highlighter swipe in the h1, no question there, no price, no header phone', () => {
    cy.get('main .hl').should('have.length', 1)
    cy.get('h1 .hl').should('exist')
    cy.get('h1').invoke('text').should('not.contain', '?')
    cy.get('main').invoke('text').should('not.match', /\$\d/)
    cy.get('header a[href^="tel:"]').should('not.exist')
  })

  it('has the trust a stranger needs under the card, and sends her back up to it', () => {
    ;['reviews', 'lesson-photos', 'faq', 'hwt-final'].forEach((s) => cy.get(`[data-cy="${s}"]`).should('exist'))
    cy.get('[data-cy="hwt-final-cta"]').should('have.attr', 'href', '#book')
    cy.get('#book [data-cy="hwt-card"]').should('exist')
  })

  it('the first button is a plain link, so a tap counts even before the page has finished loading', () => {
    cy.get('[data-cy="hwt-start"]').should('have.prop', 'tagName', 'A').and('have.attr', 'href', '#year')
  })

  it('one tap for the year, then name and number, and thanks her with the number we call from', () => {
    cy.stubFormspreeSuccess()
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-step-year"]').should('exist')
    cy.get('main form').should('have.length', 0)
    cy.get('[data-cy="hwt-year-5-6"]').click()
    cy.get('[data-cy="hwt-step-contact"]').should('contain', '02 4601 5223')
    cy.get('[data-cy="hwt-submit"]').should('contain', 'Book my free lesson').click()
    cy.get('[data-cy="hwt-done"]').should('not.exist') // name and number are required
    cy.get('[data-cy="hwt-name"]').type('Nadia Haddad')
    cy.get('[data-cy="hwt-phone"]').type('0412 345 678')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.wait('@formspreeSubmit').its('request.body').should((b) => {
      expect(b).to.include({ name: 'Nadia Haddad', phone: '0412 345 678', offer: 'how-we-teach', form_location: 'how-we-teach' })
      expect(b['What year will your child be in next year?']).to.equal('Year 5 or 6')
      expect(b._subject).to.contain('Nadia Haddad')
    })
    cy.get('[data-cy="hwt-done"]').should('contain', 'Thanks, Nadia.').and('contain', '02 4601 5223')
    cy.get('[data-cy="hwt-done"] a[href^="tel:"]').should('exist')
  })

  it('the phone’s Back button goes one screen back and keeps her answer', () => {
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-7-8"]').click()
    cy.get('[data-cy="hwt-step-contact"]').should('exist')
    cy.go('back')
    cy.get('[data-cy="hwt-year-7-8"]').should('have.attr', 'aria-pressed', 'true')
    cy.go('back')
    cy.get('[data-cy="hwt-steps"]').should('be.visible')
    cy.location('pathname').should('eq', PAGE)
  })

  it('a reload carries on where she was, with her answer kept', () => {
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-9-10"]').click()
    cy.get('[data-cy="hwt-step-contact"]').should('exist')
    cy.reload()
    cy.get('[data-cy="hwt-step-contact"]').should('exist')
    cy.contains('a', 'Back').click()
    cy.get('[data-cy="hwt-year-9-10"]').should('have.attr', 'aria-pressed', 'true')
  })

  it('the button at the bottom of the page brings her back to the card as she left it', () => {
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-3-4"]').click()
    cy.get('[data-cy="hwt-step-contact"]').should('exist')
    cy.get('[data-cy="hwt-final-cta"]').scrollIntoView().click()
    cy.get('[data-cy="hwt-step-contact"]').should('be.visible')
    cy.location('hash').should('eq', '#call')
  })

  it('a reload after sending shows the thanks again, never an empty form to send twice', () => {
    cy.stubFormspreeSuccess()
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-5-6"]').click()
    cy.get('[data-cy="hwt-name"]').type('Nadia Haddad')
    cy.get('[data-cy="hwt-phone"]').type('0412 345 678')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.get('[data-cy="hwt-done"]').should('contain', 'Thanks, Nadia.')
    cy.reload()
    cy.get('[data-cy="hwt-done"]').should('contain', 'Thanks, Nadia.')
    cy.get('[data-cy="hwt-step-contact"]').should('not.exist')
  })

  it('does not open the keyboard by itself on the name and number screen', () => {
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-3-4"]').click()
    cy.get('[data-cy="hwt-name"]').should('not.be.focused')
    cy.get('[data-cy="hwt-phone"]').should('have.attr', 'type', 'tel').and('have.attr', 'autocomplete', 'tel')
  })

  it('tells Desk the question and answer as words, and nothing it does not know', () => {
    cy.stubFormspreeSuccess()
    cy.intercept('POST', 'https://desk.simplextuition.com.au/api/v1/enquiries/website', { statusCode: 200, body: { received: true } }).as('toDesk')
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-5-6"]').click()
    cy.get('[data-cy="hwt-name"]').type('Nadia Haddad')
    cy.get('[data-cy="hwt-phone"]').type('0412 345 678')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.wait('@toDesk').its('request.body').then((raw) => {
      const b = typeof raw === 'string' ? JSON.parse(raw) : raw
      expect(b).to.include({ form: 'landing', formName: 'How we teach', name: 'Nadia Haddad', phone: '0412 345 678', page: '/how-we-teach', place: 'how-we-teach', trap: '' })
      expect(b.questions).to.deep.equal([{ question: 'What year will your child be in next year?', answer: 'Year 5 or 6' }])
      expect(b).not.to.have.any.keys('year', 'concern', 'email')
      expect(b.visit).to.be.a('string').and.not.be.empty
    })
    cy.get('[data-cy="hwt-done"]').should('exist')
  })

  it('says so and keeps her answers when nothing could take the form', () => {
    cy.stubFormspreeFailure() // and Desk does not answer (support file)
    cy.get('[data-cy="hwt-start"]').click()
    cy.get('[data-cy="hwt-year-5-6"]').click()
    cy.get('[data-cy="hwt-name"]').type('Nadia Haddad')
    cy.get('[data-cy="hwt-phone"]').type('0412 345 678')
    cy.get('[data-cy="hwt-submit"]').click()
    cy.get('[data-cy="hwt-error"]').should('contain', '02 4601 5223')
    cy.get('[data-cy="hwt-done"]').should('not.exist')
    cy.get('[data-cy="hwt-name"]').should('have.value', 'Nadia Haddad')
    cy.get('[data-cy="hwt-submit"]').should('not.be.disabled')
  })
})
