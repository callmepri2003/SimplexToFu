describe('Lead form — happy path', () => {
  beforeEach(() => {
    cy.stubFormspreeSuccess()
    cy.visit('/')
  })

  it('hero form submits and lands on /thank-you', () => {
    cy.fillLeadForm('hero')
    cy.get('[data-cy="lead-form-hero"] [data-cy="form-submit"]').click()
    cy.wait('@formspreeSubmit')
    cy.url().should('include', '/thank-you')
    cy.get('[data-cy="thank-you-page"]').should('be.visible')
  })

  it('POSTs the lead, the concern and where the form was', () => {
    cy.intercept('POST', '**/formspree.io/**', (req) => {
      expect(req.body.name).to.equal('Nadia')
      expect(req.body.phone).to.equal('0412 999 888')
      expect(req.body.yearLevel).to.equal('Year 6')
      expect(req.body.concern).to.equal('The school said something')
      expect(req.body.form_location).to.equal('final')
      req.reply({ statusCode: 200, body: { ok: true } })
    }).as('fullCheck')
    cy.fillLeadForm('final', { name: 'Nadia', phone: '0412 999 888', yearLevel: 'Year 6', concern: 'school-said' })
    cy.get('[data-cy="lead-form-final"] [data-cy="form-submit"]').click()
    cy.wait('@fullCheck')
  })

  it('concern is optional', () => {
    cy.intercept('POST', '**/formspree.io/**', (req) => {
      expect(req.body.concern).to.equal('')
      req.reply({ statusCode: 200, body: { ok: true } })
    }).as('noConcern')
    cy.fillLeadForm('hero')
    cy.get('[data-cy="lead-form-hero"] [data-cy="form-submit"]').click()
    cy.wait('@noConcern')
  })
})

describe('Lead form — validation and errors', () => {
  it('does not send when required fields are empty', () => {
    cy.intercept('POST', '**/formspree.io/**', cy.spy().as('post'))
    cy.visit('/')
    cy.get('[data-cy="lead-form-hero"] [data-cy="form-submit"]').click()
    cy.get('@post').should('not.have.been.called')
    cy.url().should('not.include', '/thank-you')
  })

  it('shows an error and lets the parent retry', () => {
    cy.stubFormspreeFailure()
    cy.visit('/')
    cy.fillLeadForm('hero')
    cy.get('[data-cy="lead-form-hero"] [data-cy="form-submit"]').click()
    cy.wait('@formspreeError')
    cy.get('[data-cy="form-error"]').should('be.visible').and('contain.text', '02 4601 5223')

    cy.stubFormspreeSuccess()
    cy.get('[data-cy="lead-form-hero"] [data-cy="form-submit"]').click()
    cy.wait('@formspreeSubmit')
    cy.url().should('include', '/thank-you')
  })
})

describe('Lead form — into Simplex Desk', () => {
  const desk = (reply) => cy.intercept('POST', 'https://desk.simplextuition.com.au/api/v1/enquiries/website', reply).as('toDesk')
  const submit = () => cy.get('[data-cy="lead-form-hero"] [data-cy="form-submit"]').click()

  it('sends Desk what the parent typed and how they found us', () => {
    cy.stubFormspreeSuccess()
    desk((req) => {
      const sent = JSON.parse(req.body)
      expect(sent).to.include({ form: 'call-back', name: 'Nadia', phone: '0412 999 888', year: 'Year 6', concern: 'The school said something', channel: 'Google', page: '/', place: 'hero', trap: '' })
      req.reply({ statusCode: 200, body: { received: true } })
    })
    cy.visit('/?utm_source=google&utm_medium=organic&utm_campaign=gbp')
    cy.fillLeadForm('hero', { name: 'Nadia', phone: '0412 999 888', yearLevel: 'Year 6', concern: 'school-said' })
    submit()
    cy.wait('@toDesk')
    cy.url().should('include', '/thank-you')
  })

  it('never keeps the parent waiting on a slow Desk', () => {
    cy.stubFormspreeSuccess()
    desk({ delay: 30000, statusCode: 200, body: { received: true } })
    cy.visit('/')
    cy.fillLeadForm('hero')
    submit()
    cy.url({ timeout: 3000 }).should('include', '/thank-you')
  })

  it('still thanks the parent when only Desk got it', () => {
    cy.stubFormspreeFailure()
    desk({ statusCode: 200, body: { received: true } })
    cy.visit('/')
    cy.fillLeadForm('hero')
    submit()
    cy.url().should('include', '/thank-you')
  })
})
