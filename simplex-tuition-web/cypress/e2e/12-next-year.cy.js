const MOBILE = { viewportWidth: 390, viewportHeight: 844 }
const PAGE = '/next-year-maths'

describe('Next year landing — a parent who was scrolling Facebook a moment ago', MOBILE, () => {
  beforeEach(() => cy.visit(PAGE))

  it('puts the first question on the first screen and never scrolls sideways', () => {
    cy.get('[data-cy="hero-headline"]').should('be.visible')
    cy.get('[data-cy="ny-step-situation"] .ny-option').first().then(($o) => {
      expect($o[0].getBoundingClientRect().bottom, 'the first answer is in the first screen').to.be.at.most(844)
    })
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390))
  })

  it('shows how it works as a four-step chain under the form, ending in the result', () => {
    cy.get('[data-cy="ny-hero"] [data-cy="ny-flow"] li').should('have.length', 4)
    cy.get('[data-cy="ny-flow"] li').last().should('have.class', 'ny-flow-end').and('contain', 'Class makes sense again')
  })

  it('follows the brand rules: one highlighter swipe in the h1, no question there, no price, no header phone', () => {
    cy.get('main .hl').should('have.length', 1)
    cy.get('h1 .hl').should('exist')
    cy.get('h1').invoke('text').should('not.contain', '?')
    cy.get('main').invoke('text').should('not.match', /\$\d/)
    cy.get('header a[href^="tel:"]').should('not.exist')
  })

  it('has no video until one is filmed, and trust sections that all send her back to the one form', () => {
    cy.get('[data-cy="ny-vsl"]').should('not.exist')
    ;['reviews', 'ny-how', 'lesson-photos', 'tutors', 'one-on-one', 'faq', 'ny-final'].forEach((s) => cy.get(`[data-cy="${s}"]`).should('exist'))
    cy.get('main form').should('have.length', 0) // the form steps are buttons until the last one
    cy.get('[data-cy="ny-final-cta"]').should('have.attr', 'href', '#book')
    cy.get('#book [data-cy="ny-form"]').should('exist')
  })

  const answerAll = () => {
    cy.get('[data-cy="ny-situation-lost-confidence"]').click()
    cy.get('[data-cy="ny-year-5-6"]').click()
    cy.get('[data-cy="ny-goal-confidence"]').click()
    cy.get('[data-cy="ny-start-holidays"]').click()
  }

  it('moves on with each tap, goes back, then asks for name and number and thanks her', () => {
    cy.stubFormspreeSuccess()
    cy.get('[data-cy="ny-situation-lost-confidence"]').click()
    cy.get('[data-cy="ny-step-year"]').should('exist')
    cy.contains('button', 'Back').click()
    cy.get('[data-cy="ny-situation-lost-confidence"]').should('have.attr', 'aria-pressed', 'true').click()
    cy.get('[data-cy="ny-year-5-6"]').click()
    cy.get('[data-cy="ny-goal-confidence"]').click()
    cy.get('[data-cy="ny-start-holidays"]').click()
    cy.get('[data-cy="ny-step-contact"]').should('exist')
    cy.get('[data-cy="ny-submit"]').click()
    cy.get('[data-cy="ny-done"]').should('not.exist') // name and number are required
    cy.get('[data-cy="ny-name"]').type('Nadia Haddad')
    cy.get('[data-cy="ny-phone"]').type('0412 345 678')
    cy.get('[data-cy="ny-submit"]').click()
    cy.wait('@formspreeSubmit').its('request.body').should((b) => {
      expect(b).to.include({ name: 'Nadia Haddad', phone: '0412 345 678', offer: 'next-year-maths', form_location: 'next-year' })
      expect(b['What year will they be in next year?']).to.equal('Year 5 or 6')
      expect(b._subject).to.contain('Nadia Haddad')
    })
    cy.get('[data-cy="ny-done"]').should('contain', 'Thanks, Nadia.')
  })

  it('tells Desk each question and answer as words, and nothing it does not know', () => {
    cy.stubFormspreeSuccess()
    cy.intercept('POST', 'https://desk.simplextuition.com.au/api/v1/enquiries/website', { statusCode: 200, body: { received: true } }).as('toDesk')
    answerAll()
    cy.get('[data-cy="ny-name"]').type('Nadia Haddad')
    cy.get('[data-cy="ny-phone"]').type('0412 345 678')
    cy.get('[data-cy="ny-submit"]').click()
    cy.wait('@toDesk').its('request.body').then((raw) => {
      const b = typeof raw === 'string' ? JSON.parse(raw) : raw
      expect(b).to.include({ form: 'landing', formName: 'Next year maths', name: 'Nadia Haddad', phone: '0412 345 678', page: '/next-year-maths', place: 'next-year', trap: '' })
      expect(b.questions).to.have.length(4)
      expect(b.questions[0]).to.deep.equal({ question: 'Which one sounds most like your child?', answer: 'Says “I am bad at maths” and has lost confidence' })
      expect(b).not.to.have.any.keys('year', 'concern', 'email')
      expect(b.visit).to.be.a('string').and.not.be.empty
    })
    cy.get('[data-cy="ny-done"]').should('exist')
  })

  it('says so and keeps her answers when nothing could take the form', () => {
    cy.stubFormspreeFailure() // and Desk does not answer (support file)
    answerAll()
    cy.get('[data-cy="ny-name"]').type('Nadia Haddad')
    cy.get('[data-cy="ny-phone"]').type('0412 345 678')
    cy.get('[data-cy="ny-submit"]').click()
    cy.get('[data-cy="ny-error"]').should('contain', '02 4601 5223')
    cy.get('[data-cy="ny-done"]').should('not.exist')
    cy.get('[data-cy="ny-name"]').should('have.value', 'Nadia Haddad')
    cy.get('[data-cy="ny-submit"]').should('not.be.disabled')
  })
})
