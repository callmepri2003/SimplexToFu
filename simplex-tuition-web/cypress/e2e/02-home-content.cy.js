describe('Home — message order and proof', () => {
  beforeEach(() => cy.visit('/'))

  it('leads with the keep-them-on-track promise', () => {
    cy.get('[data-cy="hero-headline"]').should('contain.text', 'on track')
  })

  it('shows every section in the avatar order', () => {
    const order = ['welcome', 'the-report', 'two-doors', 'one-on-one', 'lesson-photos', 'reviews', 'tutors', 'next-steps', 'faq', 'final-cta']
    order.forEach((s) => cy.get(`[data-cy="${s}"]`).should('exist'))
    cy.get('main section[data-cy]').then(($s) => {
      const actual = [...$s].map((el) => el.dataset.cy)
      expect(actual).to.deep.equal(order)
    })
  })

  it('shows the report-card hook and specific results', () => {
    cy.get('[data-cy="the-report"]').should('contain.text', 'Do more work at home.')
    cy.get('[data-cy="reviews"]').should('contain.text', '37% → 76%').and('contain.text', '93%')
  })

  it('never shows an hourly price', () => {
    cy.get('body').invoke('text').should('not.match', /\$\d+/)
  })

  it('header CTA jumps to the booking form', () => {
    cy.get('.site-header').contains('Book a free lesson').click()
    cy.url().should('include', '#book')
  })
})

describe('Contact links', () => {
  beforeEach(() => cy.visit('/'))

  it('Text links point at the Desk text line, never a personal mobile', () => {
    cy.get('a[href^="sms:"]').should('have.length.at.least', 2).each(($a) => {
      expect($a.attr('href')).to.match(/^sms:\+61468155223\?&body=/)
    })
    cy.get('a[href*="wa.me"]').should('not.exist')
    cy.get('body').invoke('html').should('not.include', '452330300')
  })

  it('phone links use the company landline', () => {
    cy.get('a[href^="tel:"]').each(($a) => expect($a.attr('href')).to.equal('tel:+61246015223'))
  })
})
