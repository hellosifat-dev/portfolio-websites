// Studio copy shared by the home page and the about page.

export const services = [
  {
    title: 'Interactive campaigns',
    text: 'Launch sites and scroll stories with one strong idea at the centre, built to load fast on the phone in your audience’s pocket.',
    items: ['WebGL and shader work', 'Scroll-driven storytelling', 'Performance budgets'],
  },
  {
    title: 'Data visualisation',
    text: 'From a spreadsheet nobody opens to a story people explore. I design the encoding first and the decoration last.',
    items: ['Explorable reports', 'Live and real-time data', 'Accessible chart fallbacks'],
  },
  {
    title: 'Museums and installations',
    text: 'Room-scale pieces, kiosks and projections that survive ten thousand curious hands and a long exhibition run.',
    items: ['Sensors and projection', 'Collection interfaces', 'Gallery-proof hardware'],
  },
  {
    title: 'Creative technology partner',
    text: 'An extra pair of hands for studios and agencies: feasibility prototypes, rescue jobs and team workshops.',
    items: ['Rapid prototypes', 'Rendering audits', 'Shader workshops'],
  },
];

export const process = [
  { name: 'Listen', time: 'Week 1', text: 'Workshops with your team, your audience and your data.' },
  { name: 'Sketch in code', time: 'Weeks 2 to 3', text: 'Three rough, working directions you can click through.' },
  { name: 'Build', time: 'Weeks 4 to 10', text: 'One direction, made solid. Weekly builds on a private link.' },
  { name: 'Tune and launch', time: 'Final weeks', text: 'Device testing, accessibility passes and a calm launch day.' },
];

export const cv = {
  experience: [
    { years: '2021 to now', title: 'Independent creative developer', place: 'Rotterdam', text: 'Campaigns, data stories and installations for brands, foundations and museums across Europe.' },
    { years: '2018 to 2021', title: 'Senior creative developer', place: 'Studio Lumenveld, Berlin', text: 'Led the WebGL team on launch sites for automotive and fashion clients.' },
    { years: '2015 to 2018', title: 'Front-end developer', place: 'Kaarsrecht Digital, Amsterdam', text: 'Built museum websites and the studio’s first touch-table software.' },
  ],
  education: [
    { years: '2011 to 2015', title: 'BA Interaction design', place: 'Maaskant Academy of Art and Design' },
    { years: '2014', title: 'Exchange term, generative art', place: 'Nordlys School of Design, Bergen' },
  ],
  teaching: [
    { years: '2023 to now', title: 'Shaders for designers, evening course', place: 'Maaskant Academy, twelve students per term' },
    { years: '2022 to now', title: 'Guest critic, graduation projects', place: 'Interaction design department' },
  ],
  skills: [
    { group: 'Graphics', items: ['Three.js', 'WebGL and GLSL', 'Point clouds and particles', 'Post-processing'] },
    { group: 'Data', items: ['D3', 'Data cleaning in Python', 'Map projections', 'Accessible charts'] },
    { group: 'Physical', items: ['Web Audio', 'WebSerial sensors', 'DMX lighting', 'Kiosk hardening'] },
    { group: 'Craft', items: ['Performance budgets', 'Accessibility audits', 'Prototyping in the browser', 'Workshops'] },
  ],
};
