// Every word on the free maths diagnostic page (/free-diagnostic). Held to the same tests as the
// other copy files: no banned words, no dollar amounts, h1 never a question, every section heading
// a sentence with a full stop.
//
// Who arrives: a parent who earlier gave only an email address to be sent our prices (on
// /how-we-teach), was emailed them, and has since had the owner's plain emails about what the
// school already knows about her child. A line at the foot of each email links here, as
// /free-diagnostic?e=<which email>. So she knows the price and she knows Pri's voice: the page
// speaks as Pri, uses the emails' own words ("where your child stands", "skill by skill",
// "one-page summary"), and has one job: pick a day and a time. Never a call-back.
//
// This is NOT the Groundwork product: nothing here about a screen to watch, or how long results
// are kept. The hour is the child's first lesson with us, and it is free.
// Short sentences, plain words, few contractions (many readers are not first-language English).
// Every fact here is one the owner confirmed or the site already states.

export const FREE_DIAGNOSTIC_PATH = '/free-diagnostic'

export const FREE_DIAGNOSTIC = {
  hero: {
    eyebrow: 'Free · 1 hour · Austral and nearby',
    // One highlighter swipe, in the h1, behind 2–4 words.
    h1: ['Find out ', 'exactly where', ' your child stands in maths.'],
    sub: 'One free hour with a Simplex tutor. We check your child’s maths skill by skill. You keep a one-page summary, even if you never book a lesson.',
    cta: 'Book the free diagnostic',
    ctaNote: 'Pick your own day and time. No contract.',
  },

  // A video from Pri, in the hero beside the headline (under it on a phone). PLACEHOLDER until it
  // is filmed: while `src` is empty nothing is drawn and the page's layout is as it is without one.
  // To go live: put the file in public/video/ and set `src` (and a `poster` image, the first
  // frame). It never plays by itself.
  vsl: {
    src: '',
    poster: '',
    title: 'Watch: what happens in the free maths diagnostic',
  },

  hour: {
    h2: 'What happens in the hour.',
    steps: [
      'Your child works through maths questions from their own year and the years before, with a tutor beside them.',
      'We mark it skill by skill: what they have, what they half have, what is missing.',
      'You get a one-page summary and we tell you what to fix first. The page is yours to keep.',
    ],
  },

  who: {
    h2: 'Who teaches.',
    body: 'I am Pri. I run Simplex Tuition in Austral. I train every tutor myself. Each one finished school with an ATAR of 95 or higher. Every tutor has a Working With Children Check.',
    // The same line the other landing pages show, and two public Google reviews from content.js,
    // found by their words so a reworded review can never be misquoted here.
    reviewsNote: (count) => `5.0 from ${count} Google reviews`,
    reviewsMatching: [/37% to 76%/, /found the gaps/],
  },

  // Shown open, as plain text: three questions, none of them a heading.
  questions: {
    h2: 'Before you book.',
    list: [
      { q: 'Is it really free?', a: 'Yes. The free maths diagnostic is your child’s first lesson with us, and it is free. The summary is free too. We hope you will book lessons after. If you do not, that is okay.' },
      { q: 'Where does it happen?', a: 'At your home, online, or with us in Austral. You choose.' },
      { q: 'What happens after?', a: 'You already have our prices from my email. There is no contract. You do not have to decide on the day.' },
    ],
  },

  // The booking: the same calendar as /groundwork, with this page's questions and order.
  book: {
    h2: 'Book the free diagnostic.',
    sub: 'About one minute.',
    steps: {
      year: { q: 'What year is your child in?' },
      child: { q: 'What is your child’s first name?', note: 'It goes on their one-page summary.', label: 'Child’s first name' },
      when: {
        q: 'Where should it happen?',
        home: { title: 'At our home', note: 'The tutor comes to us' },
        centre: { title: 'At Simplex', note: 'Our space in Austral' },
        online: { title: 'Online', note: 'By video call' },
        address: { label: 'Your address', placeholder: 'Street, suburb' },
        centreCard: { title: '27 Carnamah Rd, Austral NSW 2179', note: 'Our space in Austral.' },
        onlineCard: { title: 'Online, by video call', note: 'The tutor and your child meet on a video call.' },
        dayQ: 'Pick a day.',
        timeQ: (child, dayLabel) => `Pick a time on ${dayLabel} for ${child}’s diagnostic.`,
        timeNote: 'The free maths diagnostic takes one hour.',
      },
      // The last screen: her first name and her mobile, and the button that names the time.
      parent: { q: 'Where do we text your confirmation?', label: 'Your first name' },
      contact: { phone: 'Mobile number', note: 'Your confirmation text goes to this number.' },
    },
    notes: { 1: 'about one minute', 2: 'quick one', 3: 'halfway', 4: 'pick a day and time', 5: 'last step' },
    next: 'Next',
    back: 'Back',
    submit: 'Book the free diagnostic',
    submitFor: (when) => `Book ${when}`,
    submitting: 'Booking…',
    foot: 'Prefer to write? Reply to my email.',
    privacy: 'Free. No contract. We only use your details to book and confirm the free maths diagnostic.',
    error: 'Sorry, that did not send. Please try again, or reply to my email.',
    slotTaken: 'Sorry, someone just took that time. Please pick another.',
  },

  years: ['Kindy', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12'],

  // The thank-you page, after a booking from this page.
  thanks: {
    h1: (child) => [`${child}’s free maths diagnostic is `, 'booked.'],
    whereHome: 'The tutor comes to you.',
    whereOnline: 'Online, by video call',
    // A person sends the text, so it is promised as coming from Pri, never as sent or on its way.
    body: 'Pri will text you to confirm. Please have your child’s last school report ready. If you need to change the time, reply to my email.',
    textMessage: 'Hi Simplex, I just booked the free maths diagnostic on your website.',
  },
}
