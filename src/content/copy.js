// All site copy lives here, taken from the creative brief.

export const NAV = [
  { id: 'hero', label: 'Home' },
  { id: 'why', label: 'Why we exist' },
  { id: 'journey', label: 'The journey' },
  { id: 'manifesto', label: 'Manifesto' },
  { id: 'flag-bearers', label: 'Flag bearers' },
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
    'Not because they don’t want to learn. Not because they don’t have dreams for themselves.',
    'But because poverty, insecurity, school-related costs and inadequate facilities make getting an education harder than it should be.',
    'And while girls are ready to learn, too many schools lack the funding, facilities and support to help them stay.',
  ],
}

export const JOURNEY = {
  title: 'Let’s get Hauwa and Jennifer to school',
  scenes: [
    {
      kicker: 'Scene 01',
      heading: 'Meet Hauwa and Jennifer.',
      body: ['Two girls. Two futures. One thing in common: they want to go to school.'],
    },
    {
      kicker: 'Scene 02',
      heading: 'First up: getting to school.',
      body: [
        'Transport costs money. So does getting the books, uniforms and supplies they need.',
        'When money is tight, getting to school every day can become a difficult choice.',
      ],
      question: 'Can they afford the journey today?',
    },
    {
      kicker: 'Scene 03',
      heading: 'A classroom needs more than a roof and a blackboard.',
      body: [
        'Girls need safe learning environments, proper toilets, learning materials and the support to stay in school.',
      ],
    },
    {
      kicker: 'Scene 04',
      heading: 'The road gets harder.',
      body: [
        'Poverty, insecurity, family circumstances and gaps in education policies can push girls out of school.',
        'For girls who are married, pregnant or parenting, the opportunity to return to school may be even harder to access.',
      ],
    },
    {
      kicker: 'Scene 05',
      heading: 'Open the way.',
      body: [
        'Girls need schools that are accessible, properly funded and safe. They need policies that make it possible to return to school. And they need a government that listens.',
      ],
    },
  ],
}

export const MANIFESTO = {
  commitments: [
    {
      n: '01',
      title: 'Girls just want to have funds to learn',
      lead: 'You can’t ask girls to stay in school without funding the things that help them stay.',
      body: 'Girls need safe schools, proper sanitation, learning materials and support with the costs of education.',
      ask: 'Increased, gender-responsive education funding that addresses the barriers girls face.',
    },
    {
      n: '02',
      title: 'Every girl deserves to finish school',
      lead: 'Marriage should not be a substitute for education.',
      body: 'Married, pregnant and parenting girls deserve the opportunity to return to school, continue learning and complete their education.',
    },
    {
      n: '03',
      title: 'Give girls a seat.',
      lead: 'Nothing about girls without girls.',
      body: 'Girls know what stands in the way of their education. They deserve to be part of the decisions that shape it.',
      ask: 'Meaningful participation for girls in education policies, plans and budgets.',
    },
  ],
}

// Flag bearers: content coming from the team. Leave `people` empty to show
// the "coming soon" placeholders.
export const FLAG_BEARERS = {
  title: 'G.E.P Flag Bearers',
  people: [],
  placeholders: ['President', 'Senate', 'Chairwoman'],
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
  privacy: 'We count the cards made and keep your name and state to measure reach. Your photo never leaves your device.',
  posterPrivacy:
    'Your photo stays on your device: the background is removed right here in your browser. We only count posters made and the positions people run for.',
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

export const STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River',
  'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
  'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]
