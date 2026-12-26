// Every word on the "how we teach" landing page (/how-we-teach): where the cold Facebook ad
// "See how we teach" lands. The ad ends 'Click "See details" to see our 4 step teaching process',
// so the four steps are what she gets: in a video, or in writing until it is filmed. Held to the same tests as the other copy files: no banned
// words, no dollar amounts, h1 never a question, every section heading a sentence with a full stop.
//
// Who arrives: a parent on her phone, inside Facebook, who has never heard of Simplex and tapped
// to read, not to book. So the ask matches where she is (owner, 26 Dec 2026): an email address,
// to be sent our prices (the owner's choice of what to offer: the page shows no price, so the price
// is the one thing she wants by email). No phone number, no call. Short sentences, plain words, no idioms
// (many readers are not first-language English).
//
// The layout is the owner's (26 Dec 2026): a large headline and sub-headline across the top, the
// email form on the left, the video on the right. Nothing else above the fold.
// Every fact here is one the owner confirmed or the site already states.

export const HOW_WE_TEACH_PATH = '/how-we-teach'

export const HOW_WE_TEACH = {
  hero: {
    eyebrow: 'Austral',
    // One highlighter swipe, behind 2–4 words: the middle item.
    h1: ['The 4 steps we use to teach the maths ', 'your child missed.', ''],
    sub: 'Your child is not bad at maths. They are missing a few skills from earlier years.',
  },

  // The video that explains the four steps, on the right of the form (under the headline on a
  // phone). PLACEHOLDER until it is filmed. To go live: put the file in public/video/ and set
  // `src` (and a `poster` image, the first frame). The player then replaces the written steps
  // below; nothing else needs to change, and Desk starts counting how many press play.
  vsl: {
    src: '',
    poster: '',
    title: 'Watch: our 4 steps for teaching maths',
    // Desk's name for the video in its Analytics.
    deskText: 'Watch our 4 steps for teaching maths',
  },

  // Until the video exists, the same four steps in writing hold its place, as short as they can
  // be said (a line of how only where the step needs one), so the form is never far down a phone.
  // The ad promises the steps, so the page never opens without them.
  steps: {
    // Desk's name for this part of the page in its Analytics.
    deskText: 'Our 4 steps for teaching maths',
    list: [
      { title: 'We check the skills from earlier years.', body: 'In a free first lesson, on a tablet, with a tutor next to your child.' },
      { title: 'We find the few skills that are missing.', body: '' },
      { title: 'We teach those first, one-on-one.', body: 'One tutor, one child, one skill at a time.' },
      { title: 'Your child understands the lesson at school again.', body: '' },
    ],
  },

  // The one ask: an email address, to be sent our prices. A person sends them (the owner, by
  // hand, for now), so the promise is a day, not "instantly", and the email must hold the prices.
  ask: {
    // Desk's name for the form in its Analytics.
    deskText: 'Where should we email our prices',
    h2: 'Get our prices by email.',
    body: 'And how the free first lesson works.',
    label: 'Your email address',
    placeholder: 'you@example.com',
    button: 'Email me pricing',
    sending: 'Sending…',
    foot: 'From a real person. No phone call. No spam.',
    trust: 'Free first lesson · No contract · Working With Children Check',
    subject: 'Send pricing (how we teach)',
    wants: 'Our prices by email, and how the free first lesson works. No phone call.',
    error: (phone) => `Sorry, that did not send. Please try again, or call ${phone}.`,
    done: {
      h: 'Thanks. We will email you our prices within 24 hours.',
      body: 'Look for an email from Simplex Tuition. If it is not in your inbox, check your junk folder.',
      call: 'Would you rather talk now? Call',
    },
  },

  faqTitle: 'What parents ask first.',
  // Three questions from content.js FAQS, the risk ones. Cost is not here: it is what the email is for.
  faqQuestions: ['Is the first lesson really free?', 'Is it really one-on-one?', 'Where do lessons happen?'],

  final: {
    h2: 'Get our prices by email.',
    body: 'Leave your email and a real person will send them. No phone call.',
    cta: 'Email me pricing',
    note: 'Free first lesson · No contract · Every tutor has a Working With Children Check',
  },

  trust: {
    reviewsNote: (count) => `5.0 from ${count} Google reviews`,
  },
}
