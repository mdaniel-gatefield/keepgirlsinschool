// All site copy lives here, taken from the creative brief.

export const NAV = [
  { id: 'hero', label: 'Home' },
  { id: 'why', label: 'Why we exist' },
  { id: 'journey', label: 'The journey' },
  { id: 'manifesto', label: 'Manifesto' },
  { id: 'citizen-card', label: 'Get your card' },
]

export const HERO = {
  tagline:
    'Every girl deserves the chance to go to school, stay in school and complete her education.',
  slogan: 'Keep every girl in school.',
  enter: 'Enter',
  leave: 'Leave',
}

// Text the runaway LEAVE button cycles through as the cursor gets close.
export const LEAVE_TAUNTS = [
  'Leave',
  'Really?',
  'You sure?',
  'Wait, why?',
  'Do you hate education?',
  'Not like this…',
  'Too slow!',
  'Over here!',
  'Okay, you win?',
]

export const LEAVE_CAUGHT = 'We knew you’d stay 💕'

// Yoruba/Igbo use decomposed dot-below (U+0323) because the display font
// only carries the combining mark, not the precomposed letters.
// Translations to be reviewed by the team.
export const KEEP_GIRLS = [
  { lang: 'en', text: 'Keep girls in school' },
  { lang: 'yo', text: 'Ẹ jé kí àwọn ọmọbìnrin wà ní ilé-ìwé' },
  { lang: 'ha', text: 'A bar ’yan mata a makaranta' },
  { lang: 'ig', text: 'Debe ụmụ agbọghọ n’ụlọ akwụkwọ' },
]

export const WHY = {
  headline: 'Every day, girls across Nigeria are being left out of the classroom.',
  body: [
    'We believe every girl deserves 12 years of education and the freedom to choose her future. That’s why we’re calling for better-funded schools, stronger education policies and a national budget that puts girls’ education first. Keeping girls in school is non-negotiable.',
  ],
}

export const JOURNEY = {
  title: 'Let’s get Hauwa and Jennifer to school',
  scenes: [
    {
      body: [
        'Meet Hauwa and Jennifer.',
        'They have dreams and ambitions, and like many girls their age, they want to go to school.',
      ],
    },
    {
      body: [
        'They need to get to school, but getting there isn’t free. They have to pay for transport, buy books, and get uniforms, and when money is tight, school can become difficult to afford.',
      ],
    },
    {
      body: [
        'They’ve made it to school. Now what?',
        'A classroom needs more than four walls and a blackboard. Girls need safe classrooms, working toilets, learning materials and teachers who can support them.',
      ],
    },
    {
      body: [
        'Poverty, insecurity and family circumstances can interrupt a girl’s education.',
        'For some girls, marriage or motherhood becomes the next alternative.',
      ],
    },
    {
      body: [
        'Hauwa and Jennifer deserve the chance to learn. And so does every other Nigerian girl.',
        'That means properly funded schools, safe learning environments and national policies that ensure education for Nigerian girls is a priority.',
      ],
    },
  ],
}

// Each array item is one line: the cards break lines exactly where these do.
export const MANIFESTO = {
  commitments: [
    {
      title: ['GIRLS SHOULD HAVE FUNDS', 'TO LEARN'],
      body: ['Invest in girls’ education to grow', 'Nigeria’s economy.'],
    },
    {
      title: ['MAKE GIRLS’ EDUCATION A', 'NATIONAL PRIORITY'],
      body: ['Prioritize girls’ education in Nigeria’s', 'national budget.'],
    },
    {
      title: ['EVERY GIRL DESERVES TO', 'FINISH SCHOOL'],
      body: ['Marriage is not a substitute for', 'education.'],
    },
  ],
}

export const CARD = {
  title: 'Do it for the girls',
  intro: [
    'Show your support for girls’ education!',
    'Create your personalized membership card or campaign poster and share it with your community.',
  ],
  member: {
    title: 'Create your membership card',
    body: 'Become a member of the Girls Education Party.',
  },
  poster: {
    title: 'Create your campaign poster',
    body: 'Run for a position in the Girls Education Party, and let people know what you stand for.',
  },
  // Suggestions for the poster's position field; people can type their own.
  positions: ['President', 'Vice President', 'Senate', 'Governor', 'Chairwoman', 'Class Captain', 'Head Girl'],
  license:
    'This is to certify that the holder of this card believes every girl deserves the opportunity to go to school, complete her education and choose her own future.',
  privacy:
    'When you save or share your card, we keep your name, initials, place and date of issue, and card choices to measure reach. Your photo never leaves your device.',
  posterPrivacy:
    'Your photo stays on your device: the background is removed right here in your browser. When you save or share your poster, we keep your name, position and format to measure reach.',
}

export const SPREAD = {
  title: 'You’ve got your card. Now bring someone along.',
  body: [
    'Every girl deserves the chance to learn, grow and choose her future.',
    'Let’s make sure the people making decisions know it.',
  ],
  slogan: 'Keep every girl in school.',
  top: 'Back to the top',
}

// Footer socials: hrefs to be supplied by the team.
export const SOCIALS = [
  { label: 'Instagram', href: '' },
  { label: 'X', href: '' },
]

// Wording to be confirmed by the team.
export const DISCLAIMER =
  'Disclaimer: The Girls’ Education Party (GEP) is a mock political party created solely for advocacy and awareness. It is non-partisan, is not a registered political party, and is not affiliated with or endorsed by any existing political party.'

// Shown only on the live site, where Google Analytics runs.
export const COOKIES = {
  label: 'Cookie choice',
  body: 'Can we use Google Analytics cookies to see how people find and use this site? We never send Google your name or photo.',
  accept: 'Accept',
  decline: 'Decline',
  settings: 'Cookie settings',
}

export const STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River',
  'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
  'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]
