// Every word on the "next year's maths" landing page (/next-year-maths): where the cold
// Facebook ad lands ("Worried next year's maths will be too hard for your child?").
// Held to the same tests as the other copy files: no banned words, no dollar amounts, h1 never a
// question, every section heading a sentence with a full stop.
//
// Who arrives: a parent who was scrolling Facebook a few seconds ago. She has never heard of
// Simplex. She has a vague sense she should find a tutor before next year, and that is all. So:
// talk about her child, not about us. Short sentences, plain words, mostly no contractions (many
// readers are not first-language English). One ask, right away: four taps, then name and number.
//
// The questions below are placeholders for the owner to edit. Each multiple-choice question
// moves on as soon as an option is tapped. Add, remove or reword options freely; keep `id`
// unique within a question.
export const NEXT_YEAR_PATH = '/next-year-maths'

export const NEXT_YEAR = {
  hero: {
    eyebrow: 'K–12 maths tutoring · Austral and nearby',
    // One highlighter swipe, behind 2–4 words: the middle item. A before-and-after she can picture:
    // her child as they are now, then the moment that proves the confidence is real (Pri, 25 Dec).
    // The quote never breaks across lines (non-breaking spaces inside it).
    h1: ['Help your child go from “I\u00a0can’t\u00a0do\u00a0maths” to ', 'teaching their friends.', ''],
    // The mechanism, in order: what is really wrong, what we do about it, why that brings the
    // confidence back. The headline is the result; this is the reason to believe it.
    sub: 'Your child is not bad at maths. They are missing a few skills from earlier years. In a free first lesson, we find exactly which ones. Then we teach those first, so class makes sense again.',
  },

  form: {
    // Four taps, then name and number.
    questions: [
      {
        id: 'situation',
        q: 'Which one sounds most like your child?',
        options: [
          { id: 'okay-but-worried', label: 'Doing okay, but I worry next year will be a big jump' },
          { id: 'falling-behind', label: 'Falling a bit behind in class' },
          { id: 'lost-confidence', label: 'Says “I am bad at maths” and has lost confidence' },
          { id: 'not-sure', label: 'I am not sure how they are going' },
        ],
      },
      {
        id: 'year',
        q: 'What year will they be in next year?',
        options: [
          { id: 'k-2', label: 'Kindergarten to Year 2' },
          { id: '3-4', label: 'Year 3 or 4' },
          { id: '5-6', label: 'Year 5 or 6' },
          { id: '7-8', label: 'Year 7 or 8' },
          { id: '9-10', label: 'Year 9 or 10' },
          { id: '11-12', label: 'Year 11 or 12' },
        ],
      },
      {
        id: 'goal',
        q: 'What would help most?',
        options: [
          { id: 'confidence', label: 'Getting their confidence back' },
          { id: 'catch-up', label: 'Catching up on what they missed' },
          { id: 'get-ahead', label: 'Getting ahead before the year starts' },
          { id: 'advice', label: 'I am not sure yet. I would like some advice' },
        ],
      },
      {
        id: 'start',
        q: 'When would you like to start?',
        options: [
          { id: 'holidays', label: 'These school holidays' },
          { id: 'term-1', label: 'When Term 1 starts' },
          { id: 'looking', label: 'I am just looking for now' },
        ],
      },
    ],
    contact: {
      q: 'Where should we call you?',
      note: 'A short chat about your child. No pressure, and no contract.',
      name: 'Your full name',
      phone: 'Mobile number',
      submit: 'Call me back',
      sending: 'Sending…',
    },
    notes: { 1: 'about 30 seconds', 2: 'nice and quick', 3: 'halfway', 4: 'one more after this', 5: 'last step' },
    back: 'Back',
    // What the team sees: the form's name in Desk, and the email subject from Formspree.
    deskName: 'Next year maths',
    subject: 'New next-year maths enquiry',
    error: (phone) => `Sorry, that did not send. Please try again, or call ${phone}.`,
    done: {
      h: (name) => `Thanks, ${name}.`,
      body: 'We will call you within 24 hours. It is a short chat about your child, and you do not have to decide anything on the call.',
    },
  },

  // The video sales letter, in the hero under the headline. PLACEHOLDER until it is filmed.
  // To go live: put the file in public/video/ and set `src` (and a `poster` image, the first
  // frame). The player then replaces the placeholder card; nothing else needs to change.
  vsl: {
    src: '',
    poster: '',
    title: 'Watch: how we find what your child is missing',
    note: '90 seconds',
    placeholder: 'Video coming soon',
  },

  // Under the hero, the page earns the trust a stranger needs before leaving her number.
  // Order: proof from parents (reviews, home-page section) → how it works → real lessons
  // (photos) → who teaches (tutors) → why one-on-one → her questions → back to the form.
  // Every claim here is one content.js already holds to be true every time.
  // The strip along the bottom of the hero, for the ad "See how we help your child get good at
  // maths". The mechanism as a chain she can follow in one glance: each step causes the next,
  // and the last one is the result she wants. Short enough for one line each on a laptop.
  flow: {
    h: 'How we help your child get good at maths',
    steps: [
      { title: 'We test the earlier years', body: 'In a free first lesson, we check the skills from the years before.' },
      { title: 'We find what is missing', body: 'Most children are missing only a few skills, not everything.' },
      { title: 'We teach those first', body: 'One-on-one, one skill at a time, until it sticks.' },
      { title: 'Class makes sense again', body: 'New work builds on skills they now have. The confidence comes back.' },
    ],
  },

  how: {
    eyebrow: 'How it works',
    h2: 'Find the gaps first. Then fix them.',
    steps: [
      { title: 'We call you', body: 'Within 24 hours. A short, friendly chat about your child. You do not have to decide anything on the call.' },
      { title: 'A free first lesson', body: 'One hour, in your home or at our space in Austral. The tutor finds exactly which skills from earlier years your child is missing.' },
      { title: 'We fix those first', body: 'If you join, the same tutor teaches those skills first, every week. Class starts to make sense again, and the confidence comes back.' },
    ],
    marginNote: 'Fix the first gap. The rest get easier.',
  },

  faqTitle: 'What parents ask before they call.',
  // Questions from content.js FAQS that a cold parent asks first. Order matters: cost, then risk.
  faqQuestions: ['How much does it cost?', 'Is the first lesson really free?', 'Is it really one-on-one?', 'Where do lessons happen?', 'Will my child feel pushed?', 'Can we pause or stop?'],
  // This page's own wording for a shared answer; the homepage keeps the original.
  faqAnswers: {
    'Can we pause or stop?': 'Yes, any time. Pause for exams or holidays, or stop whenever you need to. Just let us know.',
  },

  final: {
    h2: 'Find out what your child is missing.',
    body: 'Four quick taps, then your name and number. We call you within 24 hours.',
    cta: 'Answer 4 quick questions',
    note: 'Free first lesson · No contract · Every tutor has a Working With Children Check',
  },

  trust: {
    reviewsNote: (count) => `5.0 from ${count} Google reviews`,
  },
}
