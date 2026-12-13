// All films, shots and studio facts. Every page reads from here.

/** Unsplash crop at any size. `ar` is width / height. */
export const ph = (id, w, ar, q = 70, extra = '') => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w / ar)}&q=${q}${extra}`;

/*
  Lighting plans use a 100 x 70 stage seen from above.
  kind: sun, hmi, tungsten, led, practical, bounce, flag
*/
export const FILMS = [
  {
    id: 'combi', title: 'Combi 73', lines: ['Combi', '73'], gloss: 'A van, two brothers, one spare wheel', year: 2025, kind: 'Commercial', ratio: 2.39, min: 2, client: 'Ruta Norte camper hire',
    frame: 'media/combi.jpg', wall: '#e0217e', paint: '#ff6fae', slab: '#f2a516', roll: '#fff3f6', focus: '42% 60%',
    logline: 'Two brothers drive their late father’s camper from Hermosillo to the border and argue about the music the whole way.',
    story: ['Ruta Norte asked for sixty seconds. We gave them a two-minute road film, because nobody remembers a van but everybody remembers a fight about a cassette.', 'We shot over four days with a crew of eleven and no generator. The rule was simple: if the sun could not do it, we did not shoot it. That meant driving at six in the morning and again at five, and sleeping at noon.'],
    tech: { Camera: 'ARRI Alexa 35', Lenses: 'Cooke anamorphic, 32 to 100 mm', Delivery: '4K, 2.39:1', Crew: '11 people', Shoot: '4 days, Sonora' },
    credits: { Director: 'Mateo Rivas', Photography: 'Mateo Rivas', Producer: 'Inés Barrera', Editor: 'Tomás Villar', Colour: 'Lucía Ferrán', Sound: 'Casa Muda' },
    laurels: ['Círculo Creativo, gold for direction, 2025'],
    shots: [
      { img: '1469854523086-cc02fe5d8800', title: 'The long push', lens: 75, stop: 5.6, kelvin: 5600, move: 'Tracking car, 40 km/h', note: 'The camera car holds eight metres behind the van. We let the rocks grow instead of cutting wider.', plan: { cam: [50, 62], sub: [50, 30], lights: [['sun', 88, 10, 'Morning sun'], ['flag', 18, 44, 'Nothing else']] } },
      { img: '1500530855697-b586d89ba3ee', title: 'Where they stop talking', lens: 32, stop: 8, kelvin: 5200, move: 'Locked, on the centre line', note: 'Police closed the road for nine minutes. One take, and the argument is over by the time they reach the bend.', plan: { cam: [50, 60], sub: [50, 22], lights: [['sun', 50, 6, 'High cloud'], ['bounce', 20, 50, 'Road, as a bounce']] } },
      { img: '1494783367193-149034c05e8f', title: 'Noon, no van', lens: 40, stop: 11, kelvin: 5900, move: 'Slow dolly in, two metres', note: 'The only frame shot at midday. It is meant to feel like too much light.', plan: { cam: [50, 62], sub: [50, 18], lights: [['sun', 52, 8, 'Noon sun']] } },
      { img: '1509316785289-025f5b846b35', title: 'The border, finally', lens: 50, stop: 5.6, kelvin: 4300, move: 'Pan, left to right', note: 'Twenty minutes of usable light. We rehearsed the pan for two hours with the brothers standing in a car park.', plan: { cam: [30, 60], sub: [62, 24], lights: [['sun', 6, 22, 'Last sun']] } },
    ],
  },
  {
    id: 'la-hora-azul', title: 'La hora azul', lines: ['La hora', 'azul'], gloss: 'The blue hour', year: 2024, kind: 'Short', ratio: 1.66, min: 17, client: 'Own production with IMCINE support',
    frame: 'media/hora.jpg', wall: '#f2a516', paint: '#ffc95c', slab: '#1f3fd1', roll: '#e0217e', focus: '62% 45%',
    logline: 'A night nurse has nineteen minutes between the end of her shift and the last bus. She spends them on a roof.',
    story: ['The whole film happens in one blue hour, so we shot one scene a day for twelve days and never more than nineteen minutes of it.', 'Adaeze Cole had never acted. She is a nurse, and she taught the crew how people really sit down after twelve hours on their feet.'],
    tech: { Camera: 'Arriflex 416, Super 16', Lenses: 'Zeiss Super Speeds, 25 and 50 mm', Stock: 'Kodak Vision3 500T, pushed one stop', Crew: '9 people', Shoot: '12 evenings, Colonia Roma' },
    credits: { Director: 'Mateo Rivas', Photography: 'Mateo Rivas', Cast: 'Adaeze Cole, Rubén Sotelo', Producer: 'Inés Barrera', Editor: 'Tomás Villar', Music: 'Paloma Reyes' },
    laurels: ['Morelia, best short film, 2024', 'Clermont-Ferrand, official selection, 2025'],
    shots: [
      { img: '1589156280159-27698a70f29e', title: 'First breath', lens: 50, stop: 1.4, kelvin: 7200, move: 'Handheld, breathing with her', note: 'All the light on her face is sky. The city behind her is tungsten, and we left it exactly as warm as it was.', plan: { cam: [24, 44], sub: [54, 36], lights: [['sun', 10, 8, 'Blue sky, no sun'], ['practical', 86, 22, 'Street lamps'], ['practical', 90, 48, 'Hotel sign']] } },
      { img: '1500522144261-ea64433bbe27', title: 'She remembers the time', lens: 85, stop: 2, kelvin: 6500, move: 'Locked', note: 'Eleven minutes left. We asked for nothing and waited until she looked up by herself.', plan: { cam: [50, 60], sub: [50, 32], lights: [['sun', 84, 12, 'Afterglow'], ['bounce', 20, 40, 'White sheet, 1 x 1 m']] } },
      { img: '1444723121867-7a241cacace9', title: 'The bus route', lens: 100, stop: 2, kelvin: 3400, move: 'Locked, long lens from the water tank', note: 'Pushed one stop so that the grain sits in the sky like heat.', plan: { cam: [50, 64], sub: [50, 12], lights: [['practical', 24, 14, 'The city'], ['practical', 74, 12, 'The city']] } },
      { img: '1475924156734-496f6cac6ec1', title: 'What she came up for', lens: 25, stop: 2.8, kelvin: 8000, move: 'Tilt up', note: 'A plate shot in Veracruz, matched by eye. The last shot of the film and the first one we filmed.', plan: { cam: [50, 60], sub: [50, 14], lights: [['sun', 70, 6, 'Ten minutes after sunset']] } },
    ],
  },
  {
    id: 'caballo', title: 'El caballo de Elías', lines: ['El caballo', 'de Elías'], gloss: 'Elías’s horse', year: 2023, kind: 'Feature', ratio: 1.85, min: 94, client: 'Barrera Cine',
    frame: 'media/caballo.jpg', wall: '#8a63d8', paint: '#b596f2', slab: '#e0217e', roll: '#f2a516', focus: '58% 50%',
    logline: 'A boy in the Michoacán forest decides that the white horse who appears every Thursday is his brother.',
    story: ['My first feature, written over four winters in my grandmother’s kitchen. Nobody in the film ever says whether the boy is right.', 'The horse is called Nieve. She had eleven days on the call sheet and was never late, which is more than I can say for the rest of us.'],
    tech: { Camera: 'ARRI Alexa Mini LF', Lenses: 'Vintage Canon K35, 24 to 85 mm', Delivery: '4K, 1.85:1', Crew: '34 people', Shoot: '31 days, Michoacán' },
    credits: { Director: 'Mateo Rivas', Photography: 'Mateo Rivas, Julia Ocampo', Cast: 'Iker Luna, Socorro Díaz', Producer: 'Inés Barrera', Editor: 'Tomás Villar', Music: 'Paloma Reyes' },
    laurels: ['Guadalajara, best first feature, 2023', 'San Sebastián, Horizontes Latinos, 2023', 'Ariel, nominated for photography, 2024'],
    shots: [
      { img: '1553284965-83fd3e82fa5a', title: 'Thursday', lens: 135, stop: 2.8, kelvin: 4800, move: 'Pan with the horse, 48 fps', note: 'One 18K through the trees gives the low streak on the grass. Everything above her back is left to fall into black.', plan: { cam: [30, 64], sub: [52, 34], lights: [['hmi', 92, 26, '18K through branches'], ['flag', 50, 8, '12 x 12 black']] } },
      { img: '1516410529446-2c777cb7366d', title: 'He goes to look', lens: 35, stop: 2.8, kelvin: 6800, move: 'Locked', note: 'Real fog. We had a machine on the truck and were very glad not to use it.', plan: { cam: [50, 62], sub: [42, 24], lights: [['sun', 50, 6, 'Fog, lit from behind']] } },
      { img: '1523712999610-f77fbcfc3843', title: 'The brother’s path', lens: 24, stop: 4, kelvin: 3900, move: 'Steadicam, one minute forty', note: 'Shot at eight in the morning for four days until the sun found the gap between the trunks.', plan: { cam: [50, 62], sub: [50, 26], lights: [['sun', 60, 8, 'Low sun'], ['hmi', 8, 34, '6K, as a kiss']] } },
      { img: '1469474968028-56623f02e42e', title: 'Where the forest stops', lens: 50, stop: 5.6, kelvin: 5200, move: 'Crane, up four metres', note: 'The crane came up the hill in eleven pieces on the shoulders of eleven people.', plan: { cam: [50, 60], sub: [50, 18], lights: [['sun', 14, 10, 'Sun behind rain']] } },
    ],
  },
  {
    id: 'rojo', title: 'Rojo', lines: ['Rojo'], gloss: 'Music video for Vera Lund', year: 2025, kind: 'Music video', ratio: 1.33, min: 4, client: 'Vera Lund, Casa Muda records',
    frame: 'media/rojo.jpg', wall: '#0b8f76', paint: '#3bbd9f', slab: '#f2a516', roll: '#e0217e', focus: '62% 45%',
    logline: 'One colour, one room, one day. Four minutes of somebody deciding not to leave.',
    story: ['The song is about staying, so the camera stays too. There are six shots in four minutes.', 'We painted the room the red of the singer’s hair, then painted it again because it was wrong. The second red is the one in the film.'],
    tech: { Camera: 'Arricam LT, 35 mm', Lenses: 'Cooke Speed Panchro, 50 and 75 mm', Stock: 'Kodak Vision3 250D', Crew: '14 people', Shoot: '1 day, Colonia Doctores' },
    credits: { Director: 'Mateo Rivas', Photography: 'Mateo Rivas', Artist: 'Vera Lund', Producer: 'Inés Barrera', Editor: 'Tomás Villar', 'Set paint': 'Nico Duarte, twice' },
    laurels: ['UK Music Video Awards, best photography, shortlisted, 2025'],
    shots: [
      { img: '1526510747491-58f928ec870f', title: 'She hears the door', lens: 75, stop: 2.8, kelvin: 3200, move: 'Locked for 51 seconds', note: 'One 5K through a red gel and a second, clean, very far away. Skin stays skin, and everything else agrees to be red.', plan: { cam: [44, 60], sub: [50, 32], lights: [['tungsten', 10, 24, '5K, red gel'], ['tungsten', 94, 56, '2K, clean, 9 m away']] } },
      { img: '1502823403499-6ccfcf4fb453', title: 'The second verse', lens: 50, stop: 2, kelvin: 4400, move: 'Dolly left, 60 cm', note: 'The only cool light in the film. It lasts eight bars.', plan: { cam: [24, 50], sub: [56, 34], lights: [['led', 90, 20, 'Magenta tube'], ['led', 88, 52, 'Cyan, low']] } },
      { img: '1495567720989-cebdbdd97913', title: 'The window', lens: 180, stop: 8, kelvin: 2800, move: 'Locked', note: 'The view she decides against. Filmed from the roof at the end of the same day.', plan: { cam: [50, 64], sub: [50, 10], lights: [['sun', 50, 6, 'Sunset through dust']] } },
    ],
  },
  {
    id: 'papel', title: 'Papel', lines: ['Papel'], gloss: 'Paper', year: 2022, kind: 'Documentary', ratio: 1.66, min: 41, client: 'Canal Once',
    frame: 'media/papel.jpg', wall: '#ff5638', paint: '#ff8b70', slab: '#8a63d8', roll: '#fff3f6', focus: '50% 40%',
    logline: 'One family in Puebla has cut the paper flags for every party in town since 1931. This is the year they run out of time.',
    story: ['The Téllez family cut eleven thousand flags by hand each October. We stayed with them for the last three weeks, when the table is never empty.', 'There is no interview in the film. People talk while they work, and we were lucky enough to be sweeping the floor.'],
    tech: { Camera: 'ARRI Amira', Lenses: 'Angénieux 15 to 40 mm', Delivery: 'HD broadcast and 2K DCP', Crew: '3 people', Shoot: '22 days, San Salvador Huixcolotla' },
    credits: { Director: 'Mateo Rivas', Photography: 'Mateo Rivas', Sound: 'Casa Muda', Producer: 'Inés Barrera', Editor: 'Tomás Villar', With: 'The Téllez family' },
    laurels: ['DocsMX, audience award, 2022'],
    shots: [
      { img: '1512813195386-6cf811ad3542', title: 'The first string goes up', lens: 15, stop: 8, kelvin: 5600, move: 'Handheld, on my back', note: 'I lay down in the middle of the street, and the whole town walked around me politely.', plan: { cam: [50, 46], sub: [50, 20], lights: [['sun', 82, 12, 'Open sky']] } },
      { img: '1518105779142-d975f22f1b0a', title: 'Delivery, on foot', lens: 24, stop: 5.6, kelvin: 5400, move: 'Walking with them', note: 'The street does the lighting. Stay on the shaded side and look into the colour.', plan: { cam: [34, 60], sub: [52, 28], lights: [['sun', 94, 18, 'Sun on the far wall'], ['bounce', 88, 44, 'Yellow wall']] } },
      { img: '1547995886-6dc09384c6e6', title: 'Eleven thousand flags', lens: 40, stop: 8, kelvin: 4900, move: 'Locked, from the hill', note: 'Every roof in this frame has a string tied to it by the end of the week.', plan: { cam: [50, 62], sub: [50, 18], lights: [['sun', 8, 14, 'Late sun']] } },
    ],
  },
  {
    id: 'rio-adentro', title: 'Río adentro', lines: ['Río', 'adentro'], gloss: 'Into the river', year: 2021, kind: 'Documentary', ratio: 2.39, min: 76, client: 'Barrera Cine and Arte',
    wall: '#1f3fd1', paint: '#5b78ff', slab: '#ff5638', focus: '50% 50%',
    logline: 'Five people carry water samples down a canyon that has no road, because somebody has to.',
    story: ['Nine days on foot with two biologists, a guide, a sound recordist and a camera that hated every minute of it.', 'We had four batteries a day. You learn quickly which shots you actually need.'],
    tech: { Camera: 'Sony FX9', Lenses: 'Sigma Cine, 20, 35 and 85 mm', Delivery: '4K, 2.39:1', Crew: '5 people', Shoot: '9 days on foot' },
    credits: { Director: 'Mateo Rivas', Photography: 'Mateo Rivas', Producer: 'Inés Barrera', Editor: 'Tomás Villar', Sound: 'Abril Cano', Guide: 'Don Chema Ruelas' },
    laurels: ['IDFA, official selection, 2021', 'Ambulante, jury mention, 2022'],
    shots: [
      { img: '1504893524553-b855bce32c67', title: 'Day one, from above', lens: 20, stop: 5.6, kelvin: 6500, move: 'Locked', note: 'An hour before the rain. Flat light is a gift when the rock is this black.', plan: { cam: [50, 60], sub: [50, 24], lights: [['sun', 50, 6, 'Overcast']] } },
      { img: '1488330890490-c291ecf62571', title: 'They lose the path', lens: 85, stop: 4, kelvin: 7000, move: 'Handheld', note: 'The cloud came in over four minutes and we kept rolling until there was nothing left to film.', plan: { cam: [50, 62], sub: [60, 18], lights: [['sun', 50, 6, 'Cloud']] } },
      { img: '1447752875215-b2761acb3c5d', title: 'The last bridge', lens: 20, stop: 4, kelvin: 5800, move: 'Walking, waist height', note: 'After this there is no built thing in the film for fifty-one minutes.', plan: { cam: [50, 62], sub: [50, 26], lights: [['sun', 22, 10, 'Canopy'], ['bounce', 84, 52, 'Wet wood']] } },
      { img: '1433086966358-54859d0ed716', title: 'Sample nineteen', lens: 35, stop: 8, kelvin: 6000, move: 'Locked, half-second shutter', note: 'A heavy filter and a rock for a tripod. You cannot hear anyone in this scene, so nobody speaks.', plan: { cam: [50, 60], sub: [50, 20], lights: [['sun', 50, 6, 'Gap in the canopy']] } },
    ],
  },
  {
    id: 'concierto', title: 'Última fila', lines: ['Última', 'fila'], gloss: 'Back row', year: 2023, kind: 'Music film', ratio: 1.85, min: 58, client: 'Foro Doctores',
    wall: '#ff5638', paint: '#ff8b70', slab: '#1f3fd1', focus: '50% 50%',
    logline: 'A whole concert film shot from the back of the room, where the people who love it most are standing.',
    story: ['Eight cameras, none of them on stage. We followed the same eleven people for an hour and only saw the band when they did.', 'Every light in the film belongs to the venue. The lighting operator, Memo, has a director’s credit for a reason.'],
    tech: { Camera: 'Eight Sony FX3', Lenses: 'Sigma Art primes, 24 to 135 mm', Delivery: '4K, 1.85:1', Crew: '16 people', Shoot: '1 night' },
    credits: { Directors: 'Mateo Rivas, Memo Lara', Photography: 'Mateo Rivas', Producer: 'Inés Barrera', Editor: 'Tomás Villar', Sound: 'Casa Muda' },
    laurels: ['In-Edit Barcelona, official selection, 2023'],
    shots: [
      { img: '1524368535928-5b5e00ddc76b', title: 'Doors', lens: 35, stop: 1.4, kelvin: 2900, move: 'Handheld, shoulder height', note: 'Exposed for the hands, not the stage. The stage can look after itself.', plan: { cam: [50, 62], sub: [50, 40], lights: [['practical', 30, 10, 'Stage wash'], ['practical', 70, 10, 'Stage wash']] } },
      { img: '1533174072545-7a4b6ad7a6c3', title: 'Third song', lens: 85, stop: 1.8, kelvin: 6000, move: 'Handheld', note: 'A strobe at ten flashes a second. We matched the shutter to it and kept half of them.', plan: { cam: [40, 64], sub: [52, 38], lights: [['led', 50, 8, 'Strobe bar'], ['led', 84, 16, 'Violet wash']] } },
      { img: '1516280440614-37939bbacd81', title: 'The one she came for', lens: 135, stop: 2, kelvin: 3600, move: 'Locked, for once', note: 'The band leave and the microphone stays. Nobody in the back row moves.', plan: { cam: [50, 62], sub: [50, 22], lights: [['practical', 82, 18, 'One warm spot']] } },
    ],
  },
  {
    id: 'sal', title: 'Sal', lines: ['Sal'], gloss: 'Salt', year: 2026, kind: 'Feature', ratio: 2.39, min: 101, client: 'Barrera Cine, in post-production',
    wall: '#f2a516', paint: '#ffc95c', slab: '#0b8f76', focus: '50% 60%',
    logline: 'A salt worker walks home across the flats after forty years and keeps meeting the men he used to be.',
    story: ['In post-production until March. We shot it in order, on foot, over five weeks, and the actor got visibly browner, which no make-up department could have done.', 'These are ungraded stills from the edit. The real colour is Lucía’s job, and she has asked me to stop having ideas about it.'],
    tech: { Camera: 'Arricam LT, 35 mm, 2-perf', Lenses: 'Zeiss Super Speeds, 18 to 85 mm', Stock: 'Kodak Vision3 50D and 250D', Crew: '27 people', Shoot: '35 days, Baja California Sur' },
    credits: { Director: 'Mateo Rivas', Photography: 'Julia Ocampo', Cast: 'Ignacio Robles', Producer: 'Inés Barrera', Editor: 'Tomás Villar', Music: 'Paloma Reyes' },
    laurels: ['Premiere planned for autumn 2026'],
    shots: [
      { img: '1473580044384-7ba9967e16a0', title: 'He starts walking', lens: 18, stop: 11, kelvin: 4600, move: 'Locked', note: 'Four people with rakes fixed the sand between takes. We got three takes.', plan: { cam: [50, 62], sub: [58, 22], lights: [['sun', 24, 8, 'Low sun']] } },
      { img: '1594751439417-df8aab2a0c11', title: 'The man he was at thirty', lens: 85, stop: 2, kelvin: 2900, move: 'Handheld', note: 'Sun behind, nothing in front. If you can see his face, we did it wrong.', plan: { cam: [26, 48], sub: [52, 36], lights: [['sun', 86, 44, 'Setting sun'], ['flag', 14, 22, 'Black on the near side']] } },
      { img: '1539701938214-0d9736e1c16b', title: 'The man he was at fifty', lens: 135, stop: 5.6, kelvin: 5600, move: 'Locked', note: 'Overexposed by four stops on purpose, then printed down.', plan: { cam: [50, 62], sub: [46, 34], lights: [['sun', 50, 6, 'White sky']] } },
      { img: '1500534314209-a25ddb2bd429', title: 'Home, or close to it', lens: 100, stop: 8, kelvin: 4200, move: 'Slow pan right', note: 'The last frame of the film at the moment. Ask me again in March.', plan: { cam: [50, 62], sub: [50, 16], lights: [['sun', 88, 8, 'Haze']] } },
    ],
  },
];

export const film = id => FILMS.find(f => f.id === id);
export const HERO = FILMS.slice(0, 5);
export const KINDS = ['Feature', 'Short', 'Documentary', 'Commercial', 'Music video', 'Music film'];
export const ratioName = r => ({ 1.33: '1.33, the old square', 1.66: '1.66, European wide', 1.85: '1.85, cinema flat', 2.39: '2.39, anamorphic scope' }[r]);

export const PORTRAIT = '1522075469751-3a6694fb2f61';
export const CREW = [
  { name: 'Inés Barrera', role: 'Producer', img: '1567532939604-b6b5b0db2604', text: 'Has said no to me about four hundred times. She was right about three hundred and ninety.' },
  { name: 'Julia Ocampo', role: 'Second camera, photography on Sal', img: '1607746882042-944635dfe10e', text: 'Operates when I direct. Better at waiting than anyone I know.' },
  { name: 'Tomás Villar', role: 'Editor', img: '1599566150163-29194dcaad36', text: 'Cuts from a flat with no windows and somehow always knows what time of day a scene should be.' },
];

export const YEARS = [
  [2026, 'Sal', 'Second feature, in post-production'],
  [2025, 'Combi 73 and Rojo', 'A road film and a red room'],
  [2024, 'La hora azul', 'Best short film at Morelia'],
  [2023, 'El caballo de Elías', 'First feature. Best first feature at Guadalajara'],
  [2021, 'Río adentro', 'First documentary as director'],
  [2016, 'Camera operator', 'Eleven features in five years, mostly in the rain'],
  [2012, 'CCC film school', 'Photography, Mexico City'],
  [2004, 'A broken Super 8', 'Found at La Lagunilla market. It still does not work'],
];
