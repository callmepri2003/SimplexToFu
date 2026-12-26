// Every word on the "how we teach" landing page (/how-we-teach): where the cold Facebook ad
// "See how we teach" lands. The ad ends 'Click "See details" to see our 4 step teaching process',
// so the four steps are the first thing on the page, with the free first lesson and one button.
// Held to the same tests as the other copy files: no banned words, no dollar amounts, h1 never a
// question, every section heading a sentence with a full stop.
//
// The rule for this page (owner, 26 Dec 2026): every screen says what the next tap gives, and the
// next screen gives exactly that. Reading is one screen; questions are one at a time.
//
// Who arrives: a parent on her phone, inside Facebook, who has never heard of Simplex. Short
// sentences, plain words, no idioms (many readers are not first-language English).
import { PHONE_DISPLAY } from './content'

export const HOW_WE_TEACH_PATH = '/how-we-teach'

export const HOW_WE_TEACH = {
  steps: {
    eyebrow: 'Simplex Tuition · Austral',
    // One highlighter swipe, behind 2–4 words: the middle item.
    h1: ['Our 4 steps for ', 'teaching maths.', ''],
    // Desk's name for this screen in its Analytics (step 1 of 3).
    deskText: 'Our 4 steps for teaching maths',
    list: [
      'We check the skills from earlier years.',
      'We find the few skills that are missing.',
      'We teach those first, one-on-one.',
      'Your child understands the lesson at school again.',
    ],
    offer: 'The first lesson is free. That is step 1.',
    cta: 'Book the free first lesson',
    next: 'One question, then your name and number.',
  },

  form: {
    question: {
      id: 'year',
      q: 'What year will your child be in next year?',
      options: [
        { id: 'k-2', label: 'Kindergarten to Year 2' },
        { id: '3-4', label: 'Year 3 or 4' },
        { id: '5-6', label: 'Year 5 or 6' },
        { id: '7-8', label: 'Year 7 or 8' },
        { id: '9-10', label: 'Year 9 or 10' },
        { id: '11-12', label: 'Year 11 or 12' },
      ],
    },
    contact: {
      q: 'Where should we call you?',
      note: `We call within 24 hours from ${PHONE_DISPLAY} to pick a time. No payment, no contract.`,
      name: 'Your name',
      phone: 'Mobile number',
      submit: 'Book my free lesson',
      sending: 'Sending…',
    },
    notes: { year: 'Question 1 of 2 · one tap', contact: 'Question 2 of 2 · last step' },
    back: 'Back',
    // What the team sees: the form's name in Desk, and the email subject from Formspree.
    deskName: 'How we teach',
    subject: 'New how-we-teach enquiry',
    error: (phone) => `Sorry, that did not send. Please try again, or call ${phone}.`,
    done: {
      h: (name) => `Thanks, ${name}.`,
      body: 'We will call you within 24 hours to choose a time for the free lesson. You do not have to decide anything on the call.',
      save: 'We call from this number. Save it so you know it is us:',
    },
  },

  faqTitle: 'What parents ask before they book.',
  // Questions from content.js FAQS that a cold parent asks first. Order matters: cost, then risk.
  faqQuestions: ['How much does it cost?', 'Is the first lesson really free?', 'Is it really one-on-one?', 'Where do lessons happen?', 'Will my child feel pushed?', 'Can we pause or stop?'],

  final: {
    h2: 'The first lesson is free.',
    body: 'One question, then your name and number. We call you within 24 hours.',
    cta: 'Book the free first lesson',
    note: 'No payment · No contract · Every tutor has a Working With Children Check',
  },

  trust: {
    reviewsNote: (count) => `5.0 from ${count} Google reviews`,
  },
}
