const MOBILE = { viewportWidth: 390, viewportHeight: 844 }

// The privacy policy: linked from every footer, and the page our Meta app points to for both
// its privacy policy and its data deletion instructions.
describe('Privacy policy, on a phone', MOBILE, () => {
  it('opens on the policy, dated, and never scrolls sideways', () => {
    cy.visit('/privacy')
    cy.get('[data-cy="privacy-page"]').should('be.visible')
    cy.get('[data-cy="hero-headline"]').should('contain', 'your information')
    cy.get('[data-cy="privacy-updated"]').should('contain', 'Last updated')
    cy.title().should('include', 'Privacy policy')
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390))
  })

  it('says how to have information deleted, at its own link, with a way to reach us', () => {
    cy.visit('/privacy#delete')
    cy.get('#delete').should('contain', 'delete').and('contain', 'within 30 days')
    cy.get('[data-cy="privacy-email"]').should('have.attr', 'href', 'mailto:hello@simplextuition.com.au')
    cy.get('[data-cy="privacy-contact"] a[href^="tel:"]').should('exist')
  })

  it('is a reading page: no form, no booking button, no sticky bar; one swipe; stays out of search', () => {
    cy.visit('/privacy')
    cy.get('main form').should('not.exist')
    cy.contains('a, button', /book a free lesson/i).should('not.exist')
    cy.get('[data-cy="mobile-bar"]').should('not.exist')
    cy.get('main .hl').should('have.length', 1)
    cy.get('head meta[name="robots"]').should('have.attr', 'content', 'noindex, follow')
  })

  it('is one tap from the footer of the home page', () => {
    cy.visit('/')
    cy.get('[data-cy="footer-privacy"]').click()
    cy.url().should('match', /\/privacy$/)
    cy.get('[data-cy="privacy-page"]').should('be.visible')
  })
})
