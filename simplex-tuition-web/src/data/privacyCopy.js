// The privacy policy at /privacy. Plain words, same copy rules as every other page: no banned
// words, no prices, h1 never a question, headings end with a full stop. The "delete" section has
// its own anchor (/privacy#delete) because Meta asks for a data deletion instructions link.
export const PRIVACY_PATH = '/privacy'
export const PRIVACY_EMAIL = 'hello@simplextuition.com.au'

export const PRIVACY = {
  updated: 'Last updated 18 December 2026',
  h1: ['How we look after ', 'your information.'],
  intro: 'Simplex Tuition is a small tutoring business in Austral, NSW. This page says what we collect about you and your child, why, who else handles it, and how to see it, fix it or have it deleted.',
  sections: [
    {
      id: 'collect',
      h2: 'What we collect.',
      body: ['We only collect what we need to answer you and to teach your child.'],
      list: [
        'What you give us in a form on this website or in one of our forms on Facebook or Instagram: your name, phone number, email, suburb, your child’s name and school year, and anything you tell us about how school is going.',
        'What you tell us on the phone, by text, on WhatsApp or by email. Calls to and from our office number may be recorded and written out as text so we have an accurate record. Tell us at the start of a call if you would rather it was not recorded.',
        'Once lessons start: lesson dates and attendance, your tutor’s notes on what was covered, results of any diagnostic, and a record of what was billed and paid.',
        'How you found us: the ad or link you came from, the pages you looked at on this website, and which questions in a form you answered.',
      ],
    },
    {
      id: 'use',
      h2: 'What we use it for.',
      list: [
        'To call, text or email you back about your enquiry.',
        'To book, teach and keep track of your child’s lessons, and to tell you how they are going.',
        'To send invoices and keep the payment records the law asks us to keep.',
        'To see which of our ads and pages are working.',
        'If you asked for the maths skills map, to email you now and then about maths. You can ask us to stop at any time.',
      ],
      after: ['We do not sell your information, and we do not give it to anyone for their own marketing.'],
    },
    {
      id: 'cookies',
      h2: 'Cookies and ads.',
      body: [
        'This website uses Google Analytics and the Meta Pixel. They place cookies in your browser so we can count visits and see whether an ad led to an enquiry. Meta may also use this to show our ads to you on Facebook and Instagram.',
        'You can block or clear cookies in your browser settings, and change the ads you see in your Facebook, Instagram and Google ad settings. The website works the same either way.',
      ],
    },
    {
      id: 'share',
      h2: 'Who else handles it.',
      body: ['Your child’s tutor sees what they need to teach your child. Beyond our own team, your information is only held by the companies whose services we run the business on:'],
      list: [
        'Meta (Facebook and Instagram), for our ads and enquiry forms.',
        'Google, for website statistics and the spreadsheet our bookings are written to.',
        'Formspree, which delivers the forms on this website to us.',
        'Twilio, for our phone line and text messages.',
        'Square, for card payments. We never see or store your full card number.',
        'Supabase and Vercel, which host our records system and this website, and the service that sends our email.',
      ],
      after: [
        'Some of these companies store information outside Australia, including in the United States.',
        'We may also share information if the law requires it, or if we need to in order to keep a child safe.',
      ],
    },
    {
      id: 'children',
      h2: 'Information about children.',
      body: ['Information about a child comes to us from their parent or guardian, and from the lessons themselves. This website is written for parents. We do not ask children to send us their details.'],
    },
    {
      id: 'keep',
      h2: 'How long we keep it.',
      body: [
        'We keep your information while your family is with us, and afterwards for as long as we need it for our records. If you enquired and did not go ahead, we keep the enquiry so we know who you are if you get in touch again.',
        'Our records sit in systems protected by passwords, and only the people who need them can open them.',
      ],
    },
    {
      id: 'delete',
      h2: 'See it, fix it or have it deleted.',
      body: [
        'You can ask us at any time for a copy of what we hold about you and your child, to correct it, or to delete it. This includes anything you sent us through a Facebook or Instagram form.',
        'To ask, email us, or call or text the numbers below, and tell us your name and the phone number or email you used with us. We may check a detail with you first so we know it is really you.',
        'We will delete or de-identify your information within 30 days and tell you when it is done. The only things we keep are records the law requires us to keep, such as payment records.',
      ],
    },
    {
      id: 'complaints',
      h2: 'If something is not right.',
      body: ['Tell us first and we will answer within 30 days. If you are not happy with our answer, you can contact the Office of the Australian Information Commissioner at oaic.gov.au.'],
    },
    {
      id: 'changes',
      h2: 'Changes to this page.',
      body: ['If we change how we handle your information we will update this page and the date at the top.'],
    },
  ],
  contact: {
    h2: 'How to reach us.',
    body: 'Simplex Tuition, Austral, NSW 2179.',
    emailLabel: 'Email',
    callLabel: 'Call',
    textLabel: 'Text',
  },
}
