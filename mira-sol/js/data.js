// Mira Sol: all site content lives here and is rendered into the pages.
// Brand, people and clients are fictional.

export const studio = {
  name: 'Mira Sol',
  role: 'Product & interface designer',
  email: 'hello@mirasol.design',
  phone: '+351 210 555 014',
  phoneHref: 'tel:+351210555014',
  address: 'Rua dos Remédios 41, 1100-445 Lisbon',
  hours: 'Monday to Thursday, 9:00 to 17:00 Lisbon time',
  bookingFrom: 'February 2027',
};

export const sectors = ['Fintech', 'Health', 'Mobility', 'Climate', 'Public sector', 'Tools'];
export const platforms = ['Mobile app', 'Web app', 'Wearable', 'Tablet', 'Design system'];

const U = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
export const img = U;

export const projects = [
  {
    id: 'ledger',
    name: 'Ledger',
    client: 'Ledger Finance, Lisbon and Berlin',
    year: 2026,
    sector: 'Fintech',
    platform: ['Mobile app'],
    device: 'phone',
    tint: 'cobalt',
    role: 'Lead product designer',
    team: 'One product manager, six engineers, one researcher',
    duration: '7 months',
    summary: 'Banking and invoicing for 80,000 freelancers across Europe, rebuilt around the question people actually ask: what can I spend?',
    metric: { value: 41, prefix: '+', suffix: '%', label: 'invoices paid on time' },
    impact: 41,
    metrics: [
      { value: 41, prefix: '+', suffix: '%', label: 'invoices paid on time, first quarter after launch' },
      { value: 52, prefix: '−', suffix: '%', label: 'support tickets about tax set-aside' },
      { value: 4.8, decimals: 1, label: 'average App Store rating, up from 3.9' },
    ],
    problem: [
      'Ledger had every feature a freelancer could want and a home screen that showed none of them clearly. Balances, invoices, tax estimates and a savings product all competed for the same first screen, so people opened the app, felt vaguely anxious and closed it again.',
      'Interviews with 23 customers gave us one sentence we kept coming back to: "I just want to know what I can spend without getting in trouble in April."',
    ],
    approach: [
      'We rebuilt the home screen around a single number, available to spend, with tax already set aside. Everything else moved one tap away and earned its way back only if usage data said so.',
      'Invoices became a list you act on rather than a list you read. Overdue invoices rise to the top with one primary action each: remind, call or write off. Reminders are scheduled from a sheet, not a settings page.',
      'I paired with the iOS and Android leads every week. We shipped the redesign in three slices behind feature flags so we could measure each one against the old app.',
    ],
    decisions: [
      { title: 'One number on the home screen', text: 'Available to spend replaced four competing balances. Tax set-aside is shown as a calm second line, never as a warning.' },
      { title: 'Reminders from a sheet', text: 'Scheduling a polite reminder takes two taps and never leaves the invoice. Usage of reminders went from 9% to 61% of overdue invoices.' },
      { title: 'Plain-language tax', text: 'We replaced percentages with sentences: "€3,120 kept aside for income tax". Support tickets about tax dropped by half.' },
    ],
    deliverables: ['Product strategy', 'Research synthesis', 'iOS and Android interface', 'Prototype test rounds', 'Component library'],
    tools: 'Figma, Origami Studio, Maze, Amplitude',
    quote: { text: 'Mira found the simple version of a product we had been overcomplicating for two years. Our support tickets halved in the first quarter after launch.', name: 'Helena Duarte', role: 'Co-founder and CEO, Ledger', photo: '1580489944761-15a19d654956' },
    before: { title: 'Dashboard', rows: ['Current account', 'Savings pot', 'Tax pot (est.)', 'Pending in', 'Pending out', 'Invoices (12)', 'Expenses (34)', 'Receipts', 'Cards', 'Statements'], tabs: 6 },
    flowNote: 'From the home screen to a scheduled reminder in two taps.',
    flow: [
      { screen: 'home', label: 'Home', dwell: 1900, spec: [{ x: 16, y: 104, w: 268, h: 150, label: 'One number, tax already kept aside' }] },
      { screen: 'invoice', label: 'Overdue invoice', tap: [150, 360], t: 'push', dwell: 1700, spec: [{ x: 16, y: 520, w: 268, h: 48, label: '48 px primary action' }] },
      { screen: 'remind', label: 'Schedule reminder', tap: [150, 544], t: 'sheet', dwell: 1600, spec: [{ x: 16, y: 412, w: 268, h: 150, label: 'One decision per sheet' }] },
      { screen: 'done', label: 'Reminder set', tap: [150, 590], t: 'fade', dwell: 1700 },
    ],
  },
  {
    id: 'atlas-rail',
    name: 'Atlas Rail',
    client: 'Atlas Rail, national passenger operator',
    year: 2024,
    sector: 'Mobility',
    platform: ['Web app'],
    device: 'browser',
    tint: 'sand',
    role: 'Senior product designer, booking squad',
    team: 'Two designers, one content designer, nine engineers',
    duration: '9 months',
    summary: 'Ticket booking for a national rail operator, cut from eleven steps to four without losing a single fare rule.',
    metric: { value: 38, prefix: '−', suffix: '%', label: 'checkout drop-off' },
    impact: 38,
    metrics: [
      { value: 38, prefix: '−', suffix: '%', label: 'checkout drop-off on desktop and mobile web' },
      { value: 4, label: 'steps from search to ticket, down from eleven' },
      { value: 2.1, decimals: 1, suffix: ' min', label: 'median time to book, down from 6.4' },
    ],
    problem: [
      'Booking a train took eleven screens. Each one had been added for a good reason over fifteen years: a railcard rule, a log-in wall, a review page legal asked for in 2011. Nobody owned the whole flow, so nobody could remove anything.',
      'Session recordings showed people abandoning on the passenger-type screen and again at log-in. On mobile, almost half of all sessions that reached seat selection never paid.',
    ],
    approach: [
      'I mapped every step with its owner and the rule it protected. Most rules survived; most screens did not. Passenger types and railcards moved inline next to the search. Fares now show on the train list, so the fare-class screen disappeared.',
      'Guest checkout replaced the log-in wall, with an account offered after purchase. Extras such as bike spaces moved to the ticket page, where people actually look for them.',
      'Content design did half the work. We rewrote every fare condition as a sentence a tired commuter could read on a platform.',
    ],
    decisions: [
      { title: 'Search does more', text: 'Stations, date, passengers and railcards in one composed search. Defaults remember the last trip.' },
      { title: 'Fares on the list', text: 'Each train shows its cheapest fare and its flexibility in plain words, so there is no separate fare screen.' },
      { title: 'Pay is the review', text: 'The summary sits beside the payment form. Legal signed off on one page instead of two.' },
    ],
    deliverables: ['Flow audit', 'Service map', 'Responsive web interface', 'Content guidelines', 'Accessibility review'],
    tools: 'Figma, FigJam, Hotjar, Lookback',
    quote: { text: 'The handoff files were the cleanest our engineers have ever seen. Every state, every edge case, and a reason written next to each one.', name: 'Tomás Reis', role: 'Head of Engineering, Atlas Rail', photo: '1500648767791-00dcc994a43e' },
    before: { title: 'Step 4 of 11: Passenger type', rows: ['Adult (26+)', 'Youth (12-25)', 'Child (4-11)', 'Infant (0-3)', 'Senior (65+)', 'Railcard holder?', 'Group of 10+?', 'Military pass?', 'Companion card?', 'Continue to step 5'], tabs: 3 },
    flowNote: 'Search, choose, seat, pay. Four screens, every fare rule intact.',
    flow: [
      { screen: 'search', label: 'Search', dwell: 1800 },
      { screen: 'results', label: 'Pick a train', tap: [800, 150], t: 'fade', dwell: 1700 },
      { screen: 'seat', label: 'Seat', tap: [450, 300], t: 'push', dwell: 1600 },
      { screen: 'ticket', label: 'Pay and ticket', tap: [760, 500], t: 'push', dwell: 1800 },
    ],
  },
  {
    id: 'tidepool',
    name: 'Tidepool',
    client: 'Tidepool Health',
    year: 2025,
    sector: 'Health',
    platform: ['Wearable', 'Mobile app'],
    device: 'watch',
    tint: 'sage',
    role: 'Product designer, wearables',
    team: 'One designer, one sleep scientist, five engineers',
    duration: '6 months',
    summary: 'A sleep companion for nurses, drivers and anyone whose week does not run nine to five. Fewer charts, kinder nudges.',
    metric: { value: 18, prefix: '+', suffix: ' min', label: 'average deep sleep' },
    impact: 18,
    metrics: [
      { value: 18, prefix: '+', suffix: ' min', label: 'average deep sleep over an eight-week study' },
      { value: 62, suffix: '%', label: 'still using it daily after 30 days' },
      { value: 4.8, decimals: 1, label: 'App Store rating' },
    ],
    problem: [
      'Sleep apps assume you sleep at night. Shift workers told us every app they had tried scolded them for "late nights" that were, in fact, their normal Tuesday.',
      'The existing Tidepool watch face showed nine metrics. People checked it once, felt judged and stopped wearing it to bed.',
    ],
    approach: [
      'We designed around the rota instead of the clock. You add your shifts once a month, and Tidepool plans light, caffeine and wind-down around them.',
      'The watch face shows one ring and one sentence. Charts live on the phone, for people who want them.',
    ],
    decisions: [
      { title: 'One ring, one sentence', text: 'The watch face shows sleep against your own target, never against a population average.' },
      { title: 'Rota first', text: 'Onboarding asks for your shift pattern before it asks for your bedtime.' },
      { title: 'Nudges that wait', text: 'Wind-down reminders never fire during a shift, even if the clock says it is late.' },
    ],
    deliverables: ['Watch interface', 'Companion app', 'Notification system', 'Study prototype'],
    tools: 'Figma, ProtoPie, Dovetail',
    quote: { text: 'She asks the question nobody in the room wants to ask, and then answers it with a prototype by Friday.', name: 'Priya Natarajan', role: 'VP Product, Tidepool', photo: '1531123897727-8f129e1688ce' },
    before: { title: 'Sleep score', rows: ['Score 61', 'REM 1h 12', 'Deep 0h 48', 'Light 4h 02', 'HRV 42', 'SpO2 96%', 'Resp 14', 'Temp +0.2'], tabs: 4 },
    flowNote: 'From a glance at the ring to a wind-down plan that respects tonight\'s shift.',
    flow: [
      { screen: 'ring', label: 'Last sleep', dwell: 1900 },
      { screen: 'shift', label: 'Tonight\'s shift', tap: [98, 200], t: 'push', dwell: 1700 },
      { screen: 'wind', label: 'Wind-down', tap: [98, 196], t: 'fade', dwell: 1800 },
    ],
  },
  {
    id: 'groundwork',
    name: 'Groundwork',
    client: 'Groundwork Cooperative Software',
    year: 2023,
    sector: 'Climate',
    platform: ['Web app', 'Design system'],
    device: 'browser',
    tint: 'night',
    role: 'Design lead and design system owner',
    team: 'Two designers, twelve engineers across three squads',
    duration: '14 months',
    summary: 'An analytics platform for farm cooperatives, and the design system it runs on: 140 components and counting.',
    metric: { value: 3, suffix: '×', label: 'weekly active use' },
    impact: 30,
    metrics: [
      { value: 3, suffix: '×', label: 'weekly active use among member farms' },
      { value: 140, label: 'components in the shared system' },
      { value: 3, suffix: ' days', label: 'to ship a new screen, down from nine' },
    ],
    problem: [
      'Groundwork collected excellent data from soil sensors across 900 farms. Farmers opened the dashboard twice a season because it answered questions they did not have.',
      'Three engineering squads were also building three slightly different versions of every table, chart and date picker.',
    ],
    approach: [
      'We started from the morning routine of an irrigation manager: which fields need water today and why. The overview became a ranked list of fields with one recommendation each.',
      'In parallel I built the design system with the front-end leads, tokens first, then the twelve components that covered eighty per cent of screens.',
    ],
    decisions: [
      { title: 'Recommendations before charts', text: 'Every field leads with a sentence, such as "water 14 mm before Thursday", and the chart that justifies it sits below.' },
      { title: 'Tokens as the contract', text: 'Colour, spacing and type tokens are shared between Figma and code, versioned like any other package.' },
      { title: 'Dark by default', text: 'Managers check fields at dawn in the cab of a tractor. The dark theme was the first one we designed, not an afterthought.' },
    ],
    deliverables: ['Dashboard redesign', 'Design tokens', 'Component library in Figma and React', 'Documentation site'],
    tools: 'Figma, Storybook, Tokens Studio',
    quote: { text: 'Before Mira, every squad had its own date picker. Now we argue about what to build, not how it should look.', name: 'Rui Matos', role: 'CTO, Groundwork', photo: null },
    before: { title: 'Sensor overview', rows: ['Sensor 0141', 'Sensor 0142', 'Sensor 0143', 'Sensor 0144', 'Sensor 0145', 'Sensor 0146', 'Sensor 0147', 'Export CSV'], tabs: 7 },
    flowNote: 'From a ranked list of fields to a scheduled irrigation in three clicks.',
    flow: [
      { screen: 'overview', label: 'Today\'s fields', dwell: 1900 },
      { screen: 'field', label: 'Field 14', tap: [300, 230], t: 'push', dwell: 1800 },
      { screen: 'water', label: 'Schedule water', tap: [760, 140], t: 'sheet', dwell: 1700 },
    ],
  },
  {
    id: 'pareto',
    name: 'Pareto Health',
    client: 'Pareto Health clinics',
    year: 2025,
    sector: 'Health',
    platform: ['Tablet', 'Web app'],
    device: 'tablet',
    tint: 'teal',
    role: 'Product designer',
    team: 'One designer, one PM, four engineers',
    duration: '5 months',
    summary: 'A front-desk app for 1,200 clinics that turns a noisy waiting room into a calm, ordered day.',
    metric: { value: 27, prefix: '−', suffix: '%', label: 'missed appointments' },
    impact: 27,
    metrics: [
      { value: 27, prefix: '−', suffix: '%', label: 'missed appointments after automatic reminders' },
      { value: 40, suffix: ' s', label: 'median check-in, down from three minutes' },
      { value: 1200, label: 'clinics using it every day' },
    ],
    problem: [
      'Receptionists juggled a desktop calendar, a paper sign-in sheet and two phones. Patients waited at the desk while someone looked for their file.',
    ],
    approach: [
      'We moved the front desk onto a tablet that faces the receptionist and can be turned to the patient. The day is a single column of arrivals; a patient is checked in with one tap and a confirmation the patient can read.',
      'I spent four mornings behind clinic desks before designing anything. The most useful finding: receptionists are interrupted every 50 seconds, so every screen has to survive being abandoned halfway.',
    ],
    decisions: [
      { title: 'A day, not a week', text: 'The default view is today, in arrival order, with the next patient always on top.' },
      { title: 'Turn to the patient', text: 'Confirmation screens are written for the patient to read across the desk.' },
      { title: 'Safe to abandon', text: 'Every form keeps its state. An interrupted check-in waits on the list, marked in amber.' },
    ],
    deliverables: ['Service blueprint', 'Tablet interface', 'Reminder messages', 'Training material'],
    tools: 'Figma, Maze',
    quote: { text: 'Our receptionists stopped asking for the old system after a week. That has never happened with any software we bought.', name: 'Marta Vieira', role: 'Medical director, Pareto Health', photo: null },
    before: { title: 'Appointments', rows: ['08:00 —', '08:15 —', '08:30 Silva, J.', '08:45 —', '09:00 Costa, A.', '09:15 —', '09:30 —', '09:45 Reis, M.'], tabs: 5 },
    flowNote: 'From the day\'s list to a patient checked in, in one tap and one sentence.',
    flow: [
      { screen: 'day', label: 'Today', dwell: 1900 },
      { screen: 'patient', label: 'Arrival', tap: [380, 196], t: 'push', dwell: 1700 },
      { screen: 'checked', label: 'Checked in', tap: [600, 470], t: 'fade', dwell: 1800 },
    ],
  },
  {
    id: 'fieldnote',
    name: 'Fieldnote',
    client: 'Fieldnote Research Tools',
    year: 2024,
    sector: 'Tools',
    platform: ['Mobile app'],
    device: 'phone',
    tint: 'clay',
    role: 'Product designer, contract',
    team: 'One designer, one founder, three engineers',
    duration: '4 months',
    summary: 'A note-taking app for user researchers that tags insights while the interview is still happening.',
    metric: { value: 2, suffix: '×', label: 'insights tagged per interview' },
    impact: 20,
    metrics: [
      { value: 2, suffix: '×', label: 'insights tagged per interview' },
      { value: 12000, label: 'researchers using it each month' },
      { value: 31, suffix: '%', label: 'trial-to-paid conversion' },
    ],
    problem: [
      'Researchers take notes in a hurry and tag them days later, by which point half the context is gone. Most tagging tools assume a calm desk and a large screen.',
    ],
    approach: [
      'We designed for one thumb and half your attention. Tags are suggested from the words you type and accepted with a swipe; the synthesis board builds itself as you go.',
    ],
    decisions: [
      { title: 'Tag while typing', text: 'Suggestions appear above the keyboard, never in a modal.' },
      { title: 'Board builds itself', text: 'Tagged notes cluster on a board automatically, ready for the debrief.' },
      { title: 'Quiet mode', text: 'During an interview the app hides every notification and dims to a single text field.' },
    ],
    deliverables: ['Mobile interface', 'Tagging model with the founder', 'Onboarding', 'App Store assets'],
    tools: 'Figma, Origami Studio',
    quote: { text: 'This flow is so much clearer. Ship it. That was my whole review, and I meant it.', name: 'Jonas Keller', role: 'Product manager, Fieldnote', photo: null },
    before: { title: 'Notes', rows: ['Untitled 14', 'Untitled 13', 'Interview P7', 'Untitled 12', 'Copy of P6', 'P5 final', 'P5', 'Import…'], tabs: 4 },
    flowNote: 'A note becomes a tagged insight and lands on the board without leaving the interview.',
    flow: [
      { screen: 'list', label: 'Interview notes', dwell: 1800 },
      { screen: 'tag', label: 'Tag while typing', tap: [150, 230], t: 'push', dwell: 1800 },
      { screen: 'board', label: 'Synthesis board', tap: [228, 470], t: 'fade', dwell: 1800 },
    ],
  },
  {
    id: 'cais',
    name: 'Cais',
    client: 'Municipality of Costa Clara',
    year: 2022,
    sector: 'Public sector',
    platform: ['Mobile app'],
    device: 'phone',
    tint: 'sea',
    role: 'Senior designer, Studio Nordlys',
    team: 'Three designers, a service designer, an accessibility consultant',
    duration: '11 months',
    summary: 'One app for every city service: report a broken streetlight, book a bulky-waste pickup, follow it until it is fixed.',
    metric: { value: 44, prefix: '−', suffix: '%', label: 'calls to the helpline' },
    impact: 44,
    metrics: [
      { value: 44, prefix: '−', suffix: '%', label: 'calls to the city helpline in year one' },
      { value: 210000, label: 'residents with an account' },
      { value: 100, suffix: '%', label: 'of flows pass WCAG 2.1 AA' },
    ],
    problem: [
      'The city ran fourteen separate web forms, each built by a different supplier. Residents called the helpline to ask whether their report had arrived.',
    ],
    approach: [
      'We designed one reporting pattern, photo, place and a sentence, and one tracking pattern for every service. Each report has a status a resident can read like a parcel delivery.',
      'Every flow was tested with residents over seventy and with screen-reader users before it shipped.',
    ],
    decisions: [
      { title: 'One pattern for fourteen forms', text: 'Photo, place, description. The city routes it; the resident never chooses a department.' },
      { title: 'Track like a parcel', text: 'Four plain statuses, from received to fixed, with a named team at each step.' },
      { title: 'Accessible first', text: 'Large type and voice input were in the first prototype, not the last sprint.' },
    ],
    deliverables: ['Service design', 'Mobile interface', 'Accessibility audit', 'Content style guide'],
    tools: 'Figma, Miro, VoiceOver and TalkBack testing',
    quote: { text: 'Residents stopped calling to ask if we got their report. They can see we did.', name: 'Sofia Almeida', role: 'Digital services lead, Costa Clara', photo: null },
    before: { title: 'Form 7B: Public lighting', rows: ['Parish *', 'Street code *', 'Lamp post ID *', 'Fault type *', 'Date observed *', 'Citizen ID *', 'Tax number', 'Submit'], tabs: 2 },
    flowNote: 'Report a broken streetlight in three taps and watch it get fixed.',
    flow: [
      { screen: 'home', label: 'City services', dwell: 1800 },
      { screen: 'report', label: 'Report an issue', tap: [86, 290], t: 'push', dwell: 1700 },
      { screen: 'track', label: 'Track it', tap: [150, 586], t: 'push', dwell: 1900 },
    ],
  },
  {
    id: 'orla',
    name: 'Orla',
    client: 'Orla Charging',
    year: 2023,
    sector: 'Climate',
    platform: ['Mobile app'],
    device: 'phone',
    tint: 'pine',
    role: 'Product designer, contract',
    team: 'One designer, one PM, four engineers',
    duration: '5 months',
    summary: 'An EV charging app that tells you which charger is actually free and working before you drive there.',
    metric: { value: 96, suffix: '%', label: 'sessions start first try' },
    impact: 25,
    metrics: [
      { value: 96, suffix: '%', label: 'charging sessions that start on the first try' },
      { value: 35, prefix: '−', suffix: '%', label: 'wasted trips to busy chargers' },
      { value: 3400, label: 'chargers across Portugal and Spain' },
    ],
    problem: [
      'Drivers arrived at chargers that the map said were free and found them busy, broken or blocked by a petrol car.',
    ],
    approach: [
      'We showed confidence, not just status: when the charger last reported in, and what the last three drivers said. Starting a session became one long press, so it cannot happen by accident in a pocket.',
    ],
    decisions: [
      { title: 'Freshness on the pin', text: 'Every pin shows how recently its status was confirmed.' },
      { title: 'Hold to charge', text: 'A one-second hold starts a session, with haptic ticks as it fills.' },
      { title: 'Cost while charging', text: 'Live cost sits beside the kilowatt-hours, in euros, never in credits.' },
    ],
    deliverables: ['Map and search', 'Charging flow', 'Pricing display', 'Motion specs'],
    tools: 'Figma, Rive',
    quote: { text: 'Mira made the hardest part of our product, trust, visible on a single pin.', name: 'Mateus Lobo', role: 'Head of Product, Orla', photo: null },
    before: { title: 'Map', rows: ['Filter: All', 'Connector: Any', 'Power: Any', 'Network: Any', 'Status: Unknown', 'Show legend', 'List view', 'Help'], tabs: 5 },
    flowNote: 'From the map to a charging session, with a hold that cannot fire by accident.',
    flow: [
      { screen: 'map', label: 'Nearby', dwell: 1800 },
      { screen: 'charger', label: 'Charger', tap: [182, 262], t: 'sheet', dwell: 1700 },
      { screen: 'charging', label: 'Charging', tap: [150, 584], t: 'fade', dwell: 1900 },
    ],
  },
];

export const featured = ['ledger', 'atlas-rail', 'tidepool', 'groundwork'];

export const notes = [
  {
    id: 'the-quiet-version',
    title: 'The quiet version',
    date: '2026-11-12',
    minutes: 6,
    tag: 'Process',
    excerpt: 'Every product has a quieter version hiding inside it. Finding it is less about taste and more about asking one rude question.',
    body: [
      'Every product I have worked on had a quieter version hiding inside it. Not a minimal version, which is usually just the same product with the labels removed, but a version that answers the customer\'s actual question before it answers anyone else\'s.',
      'The rude question is this: if we could only show one thing on this screen, what would it be? Teams hate it, because every feature on the screen belongs to someone. But nobody has ever answered it with "all of them".',
      'At Ledger the answer took three weeks and one sentence from a customer interview: what can I spend without getting in trouble in April? Once we agreed on that, the home screen designed itself. Balances, pots and charts did not disappear; they moved one tap away, where they had to earn their way back.',
      'The quiet version is rarely the first one I draw. It usually appears after the third or fourth prototype, when the team has seen the loud version tested and watched people struggle with it. Prototypes are how you buy the right to remove things.',
      'So I draw the loud version first, on purpose. Then we take things out, one at a time, and test each removal. The product gets calmer, and the arguments get shorter.',
    ],
    pull: 'If we could only show one thing on this screen, what would it be?',
  },
  {
    id: 'error-states-are-the-product',
    title: 'Error states are the product',
    date: '2026-09-30',
    minutes: 5,
    tag: 'Craft',
    excerpt: 'People remember the moment something went wrong far longer than the moment it worked. Design that moment first.',
    body: [
      'Most design reviews show the happy path: the full inbox, the successful payment, the chart going up and to the right. Most customers spend their worst minutes somewhere else, on the card that was declined or the train that was cancelled.',
      'I now design the error states in the first week. Not all of them, but the three that will happen most. They tell you more about the product than any happy path, because they force the team to say what the system actually knows.',
      'A good error message says what happened, in the product\'s own voice, and what to do next. It never apologises in a way that sounds like a person, and it never blames the customer. "Your card was declined by your bank. Try another card or call the number on the back" is dull, and correct.',
      'Engineers love this work, by the way. An error state written next to the API response that triggers it is the most useful line in any handoff file.',
    ],
    pull: 'An error state written next to the API response that triggers it is the most useful line in any handoff file.',
  },
  {
    id: 'prototype-on-friday',
    title: 'Prototype on Friday',
    date: '2026-08-14',
    minutes: 4,
    tag: 'Process',
    excerpt: 'A weekly ritual that keeps projects honest: whatever we decided on Monday, a customer touches it by Friday.',
    body: [
      'Every project I run has one fixed ritual. Whatever we decided on Monday, a customer touches a prototype of it on Friday. Five sessions, thirty minutes each, the whole team invited to watch.',
      'It sounds like a lot of work. It is less work than the alternative, which is a month of polished screens that a single session would have killed in the first ten minutes.',
      'The prototypes are rough on purpose. A rough prototype gets honest feedback; a polished one gets compliments. I only add visual polish once the flow has survived two Fridays in a row.',
      'The other benefit is political. It is hard to argue for a feature in a meeting when the whole team watched five people ignore it.',
    ],
    pull: 'A rough prototype gets honest feedback; a polished one gets compliments.',
  },
  {
    id: 'removing-seven-steps',
    title: 'What I learned removing seven steps from a train ticket',
    date: '2026-05-02',
    minutes: 7,
    tag: 'Case notes',
    excerpt: 'Every screen in a long flow was added for a good reason. The trick is to keep the reasons and lose the screens.',
    body: [
      'Atlas Rail\'s booking flow had eleven steps. Every one of them existed for a reason, and every reason had an owner who would defend it in a meeting.',
      'So I stopped arguing about screens and started listing reasons. A spreadsheet with one row per rule: who owns it, what goes wrong without it, where else it could live. Railcard discounts, for example, did not need a screen. They needed a field next to the passenger count.',
      'After two weeks the spreadsheet had forty-one rules and the prototype had four screens. Not one rule was lost. Legal signed off on a combined review and payment page faster than they had signed off on anything in years, because for the first time they could see every condition in one place.',
      'The lesson I keep relearning: long flows are rarely a design problem. They are an ownership problem drawn as screens.',
    ],
    pull: 'Long flows are rarely a design problem. They are an ownership problem drawn as screens.',
  },
  {
    id: 'tokens-that-survive-a-rebrand',
    title: 'Design tokens that survive a rebrand',
    date: '2026-02-20',
    minutes: 6,
    tag: 'Systems',
    excerpt: 'Name tokens after what they do, not what they look like, and your next rebrand is an afternoon instead of a quarter.',
    body: [
      'The first token set I ever made was named after colours: blue-500, grey-100. It lasted until the first rebrand, when blue became green and every name became a lie.',
      'Now I use two layers. The first describes the palette and is allowed to change: sea-600, sand-100. The second describes jobs: surface, text-muted, action-primary, border-subtle. Components only ever see the second layer.',
      'When Groundwork changed its brand colour in 2024, we changed nine values in the first layer. Not one component file was touched, and the whole product shifted colour in an afternoon.',
      'The hard part is naming the jobs. If you find yourself writing action-primary-hover-on-dark, stop and ask whether you have a design problem rather than a naming one.',
    ],
    pull: 'Components only ever see the layer that describes jobs.',
  },
  {
    id: 'teaching-interaction-design',
    title: 'Teaching interaction design to people who would rather be building',
    date: '2025-12-03',
    minutes: 5,
    tag: 'Teaching',
    excerpt: 'My students want to open the code editor on day one. I make them watch someone use a ticket machine first.',
    body: [
      'I teach a semester of interaction design at a Lisbon university, mostly to computer science students. They are quick, impatient and very good at building things nobody asked for.',
      'The first assignment is always the same: go to a station, watch ten people buy a ticket from a machine, and write down every moment someone hesitates. No laptops.',
      'They come back surprised. Not by how bad the machines are, but by how much they can learn without touching a line of code. That surprise is the whole course, really. The rest is technique.',
      'The best projects at the end of the semester are rarely the most ambitious. They are the ones where a student watched someone struggle and refused to stop until that person did not.',
    ],
    pull: 'Watch ten people buy a ticket from a machine, and write down every moment someone hesitates.',
  },
];

export const testimonials = [
  { text: 'Mira found the simple version of a product we had been overcomplicating for two years. Our support tickets halved in the first quarter after launch.', name: 'Helena Duarte', role: 'Co-founder and CEO, Ledger', context: 'Seven-month redesign, 2026', photo: '1580489944761-15a19d654956' },
  { text: 'The handoff files were the cleanest our engineers have ever seen. Every state, every edge case.', name: 'Tomás Reis', role: 'Head of Engineering, Atlas Rail', context: 'Booking flow, 2024', photo: '1500648767791-00dcc994a43e' },
  { text: 'She asks the question nobody in the room wants to ask, and then answers it with a prototype by Friday.', name: 'Priya Natarajan', role: 'VP Product, Tidepool', context: 'Wearable launch, 2025', photo: '1531123897727-8f129e1688ce' },
];

export const services = [
  { id: 'product', name: 'Product design', weeks: '10 to 16 weeks', price: 'From €28,000', text: 'End-to-end design for a new product or a major redesign, from the first interview to the last edge case in the error states.', includes: ['Research and framing', 'Weekly prototypes tested with customers', 'Interface design for every state', 'Build support through launch'] },
  { id: 'system', name: 'Design systems', weeks: '8 to 12 weeks', price: 'From €22,000', text: 'Component libraries your engineers will actually use, documented in Figma and in code, with tokens that survive a rebrand.', includes: ['Interface audit', 'Tokens and theming', 'Core components in Figma and code', 'Documentation and adoption plan'] },
  { id: 'audit', name: 'UX audit', weeks: '2 weeks', price: '€6,500 fixed', text: 'One product, two weeks, a ranked list of what is costing you customers and how to fix it. Useful before a big roadmap decision.', includes: ['Five usability sessions', 'Analytics review', 'Ranked findings with fixes', 'Half-day workshop with your team'] },
  { id: 'advisory', name: 'Advisory', weeks: 'Monthly', price: '€3,200 a month', text: 'Two days a month as a senior design partner for founders and design leads: critique, hiring help and a second opinion.', includes: ['Two days a month', 'Design critique', 'Hiring and portfolio reviews', 'Slack access, answered within a day'] },
];

export const processSteps = [
  { name: 'Listen', weeks: 'Week 1', text: 'Interviews with your team and your customers. I read the support tickets too, and map the flow as it really is.' },
  { name: 'Frame', weeks: 'Weeks 2 to 3', text: 'We agree on the problem, the number that tells us it is solved, and what we will deliberately not build.' },
  { name: 'Design', weeks: 'Weeks 4 to 9', text: 'Weekly prototypes tested with real customers. You see progress every Friday, not at the end.' },
  { name: 'Ship', weeks: 'Week 10 onwards', text: 'I pair with engineering through launch and stay on for a month of tuning against the number we chose.' },
];

export const faqs = [
  { q: 'How many projects do you take on at once?', a: 'Never more than three, and usually two. Each client gets at least two full days a week and a standing Friday review.' },
  { q: 'Do you work with in-house design teams?', a: 'Often. I can lead a project end to end or join your team as a senior designer for a set period, in your tools and at your stand-ups.' },
  { q: 'Can you work in our time zone?', a: 'I work from Lisbon and overlap comfortably with UK and European hours. For US East Coast teams I keep two late afternoons a week free for calls.' },
  { q: 'What do you need from us to start?', a: 'A product owner who can make decisions, access to five customers for research in the first week, and an engineer who can join the Friday sessions.' },
  { q: 'Do you write code?', a: 'Enough to build realistic prototypes and to review front-end pull requests for design accuracy. I do not write production code.' },
  { q: 'How do payments work?', a: 'Fixed-scope work is invoiced in three parts: at kick-off, at the midpoint review and at launch. Advisory is invoiced monthly in advance.' },
];

export const career = [
  { years: '2014 to 2016', place: 'Atelier Ponto, Porto', role: 'Print and editorial designer', text: 'Magazines, books and wayfinding. Learned that every element on a page has to earn its place.' },
  { years: '2016 to 2020', place: 'Studio Nordlys, Copenhagen', role: 'Interaction designer, then senior', text: 'Public-sector services for Danish and Portuguese municipalities, including Cais.' },
  { years: '2020 to 2023', place: 'Pagaro payments, Lisbon', role: 'Head of design', text: 'Grew the design team from two to nine through a Series B. Built the first design system.' },
  { years: '2023 to now', place: 'Independent, Lisbon', role: 'Product and interface designer', text: 'Three or four projects a year with fintech, health and mobility teams. Teaching on Wednesdays.' },
];

export const talks = [
  { year: 2026, title: 'The quiet version', where: 'Design Matters, Copenhagen' },
  { year: 2025, title: 'Error states are the product', where: 'UX Lisbon' },
  { year: 2025, title: 'Prototype on Friday', where: 'Config community meetup, Porto' },
  { year: 2024, title: 'Eleven steps to four', where: 'Service Design Days, Barcelona' },
];

// Week-by-week availability. Week starts are Mondays.
// 'booked' = full, 'limited' = one day a week free, 'open' = can start a project.
export const availability = {
  start: '2026-12-07',
  weeks: 26,
  booked: [['2026-12-07', '2027-02-08']],
  limited: [['2027-02-15', '2027-02-22'], ['2027-04-26', '2027-04-26']],
  closed: [['2026-12-21', '2026-12-28'], ['2027-04-19', '2027-04-19']],
};

export const estimator = {
  types: [
    { id: 'product', name: 'Product design', weeks: 12, rate: 2400, text: 'A new product or a major redesign.' },
    { id: 'system', name: 'Design system', weeks: 10, rate: 2300, text: 'Tokens, components and documentation.' },
    { id: 'audit', name: 'UX audit', weeks: 2, fixed: 6500, text: 'Two weeks, ranked findings, a workshop.' },
    { id: 'unsure', name: 'Not sure yet', weeks: 3, rate: 2400, text: 'A short discovery to find the right scope.' },
  ],
  addons: [
    { id: 'research', name: 'Customer research', weeks: 2, applies: ['product', 'system', 'unsure'] },
    { id: 'testing', name: 'Weekly prototype testing', weeks: 1, applies: ['product', 'unsure'] },
    { id: 'starter', name: 'Starter design system', weeks: 3, applies: ['product'] },
    { id: 'docs', name: 'Documentation site', weeks: 2, applies: ['system'] },
    { id: 'launch', name: 'Launch support, one month', weeks: 4, light: true, applies: ['product', 'system'] },
    { id: 'workshop', name: 'Extra team workshop', weeks: 0, flat: 1200, applies: ['audit', 'product', 'system', 'unsure'] },
  ],
  timelines: [
    { id: 'asap', name: 'As soon as possible' },
    { id: 'quarter', name: 'In the next three months' },
    { id: 'flexible', name: 'Flexible' },
  ],
};
