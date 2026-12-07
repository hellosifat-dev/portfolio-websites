// Lumen Frames content. Everything on the site is rendered from this module.
// Photos are Unsplash images; the brand, people and places of the studio are fictional.

export const STUDIO = {
  name: 'Lumen Frames',
  owner: 'Teo Almeida',
  email: 'studio@lumenframes.co',
  phone: '+351 21 555 0148',
  phoneHref: 'tel:+351215550148',
  address: 'Rua das Flores 41, 1200-193 Lisbon',
  lat: 38.7095, lon: -9.1436,
  hours: [['Tuesday to Friday', '11:00 to 18:00'], ['Saturday', '10:00 to 14:00'], ['Sunday and Monday', 'Out shooting']],
};

const U = 'https://images.unsplash.com/photo-';
/** Unsplash URL; pass h to crop. */
export const src = (id, w, h) => `${U}${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=${w > 1400 ? 72 : 76}`;
export const srcset = (id, widths = [480, 800, 1200, 1600]) => widths.map(w => `${src(id, w)} ${w}w`).join(', ');

// camera bodies and lenses
const GFX = 'Fujifilm GFX 50R', M6 = 'Leica M6';
const L = {
  g23: 'GF 23mm f/4', g45: 'GF 45mm f/2.8', g110: 'GF 110mm f/2', g250: 'GF 250mm f/4',
  m35: 'Summicron 35mm f/2', m50: 'Summilux 50mm f/1.4', m90: 'Elmarit 90mm f/2.8',
};
const FOCAL = { g23: 23, g45: 45, g110: 110, g250: 250, m35: 35, m50: 50, m90: 90 };

// [id, code, title, place, country, lat, lon, date, story, type, tags, unsplash, aspect, alt, lens, f, shutter, iso, film, note]
const RAW = [
  // Last Light, Dolomites
  ['giau', '07', 'Last light on Passo Giau', 'Passo Giau', 'Italy', 46.483, 12.054, '2025-10-04', 'last-light', 'travel', ['mountain'], '1508739773434-c26b3d09e071', 1.504, 'Last light on a jagged Dolomite peak under a clear teal sky', 'm35', 11, '1/125', 100, 'Kodak Ektar 100', 'Forty minutes of waiting for nine minutes of colour. The shepherd\'s hut below was the only other light on the pass.'],
  ['braies', '02A', 'Seven o\'clock, Lago di Braies', 'Lago di Braies', 'Italy', 46.694, 12.085, '2025-09-27', 'last-light', 'travel', ['mountain', 'water'], '1501785888041-af3ef285b470', 1.504, 'Wooden boat on a turquoise alpine lake below limestone peaks', 'm35', 8, '1/250', 100, 'Kodak Ektar 100', 'The rowing boats stay chained until nine. At seven the lake belongs to whoever got up for it.'],
  ['cortina-night', '14', 'Night walk above Cortina', 'Cortina d\'Ampezzo', 'Italy', 46.54, 12.14, '2025-09-30', 'last-light', 'travel', ['mountain', 'night'], '1519681393784-d120267933ba', 1.504, 'Milky Way over snow-covered peaks', 'g23', 4, '20s', 3200, 'Digital', 'Three hours before sunrise, head torch off, counting to twenty for every frame.'],
  ['inversion', '19A', 'Above the inversion, Sass Pordoi', 'Sass Pordoi', 'Italy', 46.488, 11.81, '2025-10-07', 'last-light', 'travel', ['mountain'], '1506905925346-21bda4d32df4', 1.504, 'Dolomite peaks rising out of a sea of cloud at sunrise', 'g110', 8, '1/500', 100, 'Digital', 'The first cable car runs at nine. We walked up in the dark and found the valley gone under cloud.'],
  ['funes', '22', 'Val di Funes, late afternoon', 'Val di Funes', 'Italy', 46.64, 11.70, '2025-10-09', 'last-light', 'travel', ['mountain'], '1490682143684-14369e18dce8', 1.504, 'Low sun pouring gold over forested mountain slopes', 'g250', 5.6, '1/320', 200, 'Digital', 'A long lens pointed at the sun, which you are told never to do. The forest turned to smoke.'],
  ['carezza', '25A', 'Lago di Carezza', 'Lago di Carezza', 'Italy', 46.41, 11.575, '2025-10-11', 'last-light', 'travel', ['mountain', 'water'], '1464822759023-fed622ff2c3b', 1.504, 'Green lake below pine forest and pale peaks', 'm35', 5.6, '1/125', 400, 'Kodak Portra 400', 'The last roll of the trip, shot in the rain between two buses.'],

  // Salt & Stone, Morocco and Egypt
  ['koutoubia', '03', 'Koutoubia at dusk', 'Marrakech', 'Morocco', 31.624, -7.993, '2024-02-11', 'salt-and-stone', 'travel', ['city'], '1597212618440-806262de4f6b', 1.504, 'Minaret of the Koutoubia mosque with the snowy Atlas behind', 'g110', 5.6, '1/250', 200, 'Digital', 'The Atlas only shows itself on clear winter evenings. The call to prayer started as the shutter closed.'],
  ['caravan', '24', 'Caravan, Erg Chebbi', 'Erg Chebbi', 'Morocco', 31.10, -4.01, '2024-02-17', 'salt-and-stone', 'travel', ['desert'], '1489493585363-d69421e0edd3', 1.504, 'Camel caravan crossing orange dunes', 'g250', 8, '1/1000', 200, 'Digital', 'Hassan walked the camels along the ridge twice so the light could catch up with them.'],
  ['dunes', '26A', 'Morning, Erg Chebbi', 'Erg Chebbi', 'Morocco', 31.12, -4.02, '2024-02-18', 'salt-and-stone', 'travel', ['desert'], '1473580044384-7ba9967e16a0', 1.504, 'Rippled sand dunes with a hazy sun low in the sky', 'm35', 11, '1/500', 100, 'Kodak Ektar 100', 'Wind erased our footprints overnight. By eight the ripples were the only thing moving.'],
  ['fes', '31', 'Fountain, Fes el-Bali', 'Fes', 'Morocco', 34.065, -4.973, '2024-02-24', 'salt-and-stone', 'travel', ['city'], '1539020140153-e479b8c22e70', 1.504, 'Zellige tiled fountain under carved plaster arches', 'm35', 2.8, '1/60', 400, 'Kodak Portra 400', 'A fountain in a courtyard we were not supposed to be in. The caretaker made tea instead of asking us to leave.'],
  ['cairo', '05', 'Minarets from the Citadel', 'Cairo', 'Egypt', 30.029, 31.26, '2024-03-02', 'salt-and-stone', 'travel', ['city'], '1572252009286-268acec5ca0a', 1.504, 'Domes and minarets of old Cairo in a warm haze', 'g110', 8, '1/320', 100, 'Digital', 'Cairo dust does the work of a diffusion filter. Everything after four o\'clock looks like a painting.'],
  ['giza', '09A', 'Giza, before the gates open', 'Giza', 'Egypt', 29.979, 31.134, '2024-03-04', 'salt-and-stone', 'travel', ['desert'], '1539650116574-8efeb43e2750', 1.504, 'The pyramids of Giza in pale morning light', 'g45', 8, '1/250', 100, 'Digital', 'Shot from the road at a quarter to seven, while the ticket office was still shuttered.'],
  ['pyramid', '12', 'Riders below Khufu', 'Giza', 'Egypt', 29.976, 31.131, '2024-03-04', 'salt-and-stone', 'travel', ['desert'], '1503177119275-0aa32b3a9368', 1.504, 'Riders on horseback at the foot of the Great Pyramid', 'm50', 8, '1/500', 400, 'Kodak Portra 400', 'Scale is the whole picture. Without the riders it is just a triangle.'],
  ['sphinx', '13A', 'The Sphinx, side on', 'Giza', 'Egypt', 29.975, 31.137, '2024-03-05', 'salt-and-stone', 'travel', ['desert'], '1568322445389-f64ac2515020', 0.649, 'The Sphinx in profile in front of a pyramid', 'm90', 5.6, '1/500', 400, 'Kodak Portra 400', 'Everyone photographs the face. The shoulders are the better story.'],

  // Blue Hour, North
  ['reykjavik', '01', 'Hallgrímskirkja, ten in the morning', 'Reykjavík', 'Iceland', 64.142, -21.927, '2023-11-03', 'blue-hour-north', 'travel', ['city'], '1474690870753-1b92efa1f2d8', 1.504, 'The stepped concrete church of Hallgrímskirkja under a blue sky', 'm35', 8, '1/250', 400, 'Kodak Portra 400', 'In November the sun rises at ten and never gets above the rooftops. The whole day is a long morning.'],
  ['seljalandsfoss', '31A', 'Seljalandsfoss', 'Seljalandsfoss', 'Iceland', 63.616, -19.99, '2023-11-05', 'blue-hour-north', 'travel', ['water'], '1476610182048-b716b8518aae', 1.653, 'Waterfall falling over a green cliff at sunset', 'g45', 11, '1/4s', 100, 'Digital', 'A quarter second is enough to turn the water to silk without losing its weight.'],
  ['canyon', '08', 'Fjaðrárgljúfur', 'Fjaðrárgljúfur', 'Iceland', 63.77, -18.17, '2023-11-07', 'blue-hour-north', 'travel', ['water', 'mountain'], '1504893524553-b855bce32c67', 0.667, 'River winding through a deep moss-covered canyon', 'g23', 8, '1/30', 400, 'Digital', 'Lying flat on wet moss at the edge, with Ana holding my belt.'],
  ['stokksnes', '16', 'Vestrahorn from Stokksnes', 'Stokksnes', 'Iceland', 64.25, -14.97, '2023-11-10', 'blue-hour-north', 'travel', ['mountain', 'water'], '1504829857797-ddff29c27927', 1.504, 'Black sand beach and tide pools below the Vestrahorn mountain', 'g23', 11, '1/8', 100, 'Digital', 'The tide comes in fast here. The tripod legs were in water by the third frame.'],
  ['romsdalen', '20', 'Romsdalen, blue hour', 'Åndalsnes', 'Norway', 62.567, 7.687, '2024-01-19', 'blue-hour-north', 'travel', ['mountain', 'night'], '1483728642387-6c3bdd6c93e5', 1.515, 'Dark teal mountains under a pale winter sky', 'm50', 2.8, '1/30', 400, 'Kodak Portra 400', 'January light in the fjords lasts four hours and all of it is blue.'],
  ['senja-flag', '27A', 'Late sun, Bergsbotn', 'Senja', 'Norway', 69.43, 17.36, '2024-03-08', 'blue-hour-north', 'travel', ['mountain'], '1520769669658-f07657f5a307', 1.504, 'Norwegian flag on a pole against a low orange sun', 'm35', 8, '1/250', 400, 'Kodak Portra 400', 'A family had driven up to watch the sun go down. They raised the flag for it.'],
  ['aurora', '05A', 'Aurora over Senja', 'Senja', 'Norway', 69.3, 17.3, '2024-03-09', 'blue-hour-north', 'travel', ['night'], '1531366936337-7c912a4589a7', 1.504, 'Green and violet aurora over a snowfield', 'g23', 4, '15s', 1600, 'Digital', 'Minus eighteen degrees. The batteries lived inside my jacket and the camera did not.'],

  // The Long Walk, Kyoto to Tokyo
  ['pontocho', '04', 'Pontochō lantern', 'Kyoto', 'Japan', 35.006, 135.771, '2023-03-20', 'the-long-walk', 'travel', ['city', 'night'], '1528360983277-13d401cdc186', 1.504, 'Red paper lantern glowing in a narrow Kyoto alley at night', 'm50', 1.4, '1/60', 800, 'CineStill 800T', 'The night before the first step. One beer, one roll, early to bed.'],
  ['higashiyama', '11A', 'Higashiyama', 'Kyoto', 'Japan', 34.998, 135.781, '2023-03-21', 'the-long-walk', 'travel', ['city'], '1493976040374-85c8e12f0c0e', 1.504, 'Two women in kimono walking a lantern-lit street toward a pagoda', 'm50', 2, '1/125', 400, 'Kodak Portra 400', 'Day one, kilometre zero. I almost did not take it because it looked too much like a postcard.'],
  ['inari', '02', 'Fushimi Inari before dawn', 'Fushimi', 'Japan', 34.967, 135.773, '2023-03-22', 'the-long-walk', 'travel', ['city'], '1478436127897-769e1b3f0f36', 1.504, 'Tunnel of vermilion torii gates on a stone path', 'm35', 2, '1/30', 800, 'CineStill 800T', 'Ten thousand gates and nobody else on the path at five in the morning.'],
  ['yasaka', '06A', 'Yasaka pagoda at dusk', 'Kyoto', 'Japan', 34.998, 135.778, '2023-03-23', 'the-long-walk', 'travel', ['city'], '1545569341-9eb8b30979d9', 1.504, 'Five-storey pagoda above Kyoto rooftops at dusk', 'g110', 4, '1/125', 400, 'Digital', 'The last evening in Kyoto, from a hotel roof I talked my way onto.'],
  ['chureito', '17', 'Chūreitō', 'Fujiyoshida', 'Japan', 35.501, 138.801, '2023-04-09', 'the-long-walk', 'travel', ['mountain', 'city'], '1528164344705-47542687000d', 1.538, 'Snow-capped Mount Fuji behind a red pagoda roof', 'm35', 8, '1/250', 100, 'Kodak Ektar 100', 'A two-day detour off the Tōkaidō, 398 steps up, for a mountain that hid behind cloud until the last hour.'],
  ['fuji-sakura', '21', 'Fuji through cherry blossom', 'Kawaguchiko', 'Japan', 35.51, 138.76, '2023-04-10', 'the-long-walk', 'travel', ['mountain'], '1490806843957-31f4c9a91c65', 1.504, 'Mount Fuji framed by pink cherry blossom', 'g110', 5.6, '1/500', 100, 'Digital', 'Peak bloom lasted four days. We arrived on the third.'],
  ['hakone', '18', 'Torii on Lake Ashi', 'Hakone', 'Japan', 35.205, 139.025, '2023-04-12', 'the-long-walk', 'travel', ['water'], '1492571350019-22de08371fd3', 1.299, 'Red torii gate standing in the still water of a lake under grey clouds', 'g45', 11, '2s', 100, 'Digital', 'A ten-stop filter and a two-second exposure to flatten the lake into glass.'],
  ['shinjuku', '28', 'Shinjuku, eleven at night', 'Tokyo', 'Japan', 35.694, 139.703, '2023-04-15', 'the-long-walk', 'travel', ['city', 'night'], '1542051841857-5f90071e7989', 1.504, 'Neon-lit Tokyo street with traffic at night', 'm35', 2, '1/60', 800, 'CineStill 800T', 'After three weeks of rice fields, the city felt like walking into a pinball machine.'],
  ['shibuya', '29A', 'Shibuya crossing', 'Tokyo', 'Japan', 35.659, 139.700, '2023-04-15', 'the-long-walk', 'travel', ['city', 'night'], '1540959733332-eab4deabeeaf', 1.538, 'Crowds crossing Shibuya scramble crossing under neon', 'm35', 2.8, '1/30', 800, 'CineStill 800T', 'Shot from a coffee shop window, elbows on the counter for a steadier thirtieth.'],
  ['kabukicho', '30', 'Kabukichō signs', 'Tokyo', 'Japan', 35.695, 139.703, '2023-04-14', 'the-long-walk', 'travel', ['city', 'night'], '1503899036084-c55cdd92da26', 0.667, 'Tower of glowing neon signs in Tokyo at night', 'm50', 2, '1/125', 800, 'CineStill 800T', 'CineStill turns every red sign into a halo. Here there were three hundred of them.'],
  ['meguro', '25', 'Meguro river after rain', 'Tokyo', 'Japan', 35.644, 139.699, '2023-04-16', 'the-long-walk', 'travel', ['city', 'night', 'water'], '1524413840807-0c3cb6fa808d', 1.504, 'Cherry blossom over a narrow canal lit pink at night', 'm50', 1.4, '1/30', 800, 'CineStill 800T', 'The rain stopped at nine and the whole street came out with umbrellas still open.'],
  ['yanaka', '23A', 'Tea shop, Yanaka', 'Tokyo', 'Japan', 35.727, 139.767, '2023-04-18', 'the-long-walk', 'travel', ['city'], '1480796927426-f609979314bd', 1.504, 'Traditional wooden shopfront with bicycles parked outside', 'm35', 4, '1/125', 400, 'Kodak Portra 400', 'Old Tokyo survives in Yanaka because the firebombing missed it. The owner has sold tea here for fifty-one years.'],
  ['tokyo-tower', '36', 'Arrival', 'Tokyo', 'Japan', 35.66, 139.73, '2023-04-21', 'the-long-walk', 'travel', ['city'], '1513407030348-c983a97b98d8', 1.504, 'Tokyo skyline with the red Tokyo Tower under a teal sky', 'g45', 8, '1/250', 100, 'Digital', 'Frame thirty-six of the last roll, the morning after we reached Nihonbashi.'],

  // Coastlines, Liguria and Venice
  ['bonassola', '03A', 'Bonassola, the evening swim', 'Bonassola', 'Italy', 44.183, 9.584, '2022-05-14', 'coastlines', 'travel', ['water'], '1507525428034-b723cf961d3e', 1.504, 'Waves running up a sandy beach under a setting sun', 'm35', 8, '1/250', 400, 'Kodak Portra 400', 'Everyone in town swims at seven. The light swims with them.'],
  ['vernazza', '10', 'Vernazza at blue hour', 'Vernazza', 'Italy', 44.135, 9.683, '2022-05-17', 'coastlines', 'travel', ['water', 'night'], '1499678329028-101435549a4e', 1.504, 'Cliffside village with lit windows above a dark sea at dusk', 'g45', 8, '4s', 100, 'Digital', 'The windows switch on one by one. I waited for the bakery.'],
  ['manarola', '08A', 'Manarola', 'Manarola', 'Italy', 44.107, 9.728, '2022-05-18', 'coastlines', 'travel', ['water', 'city'], '1516483638261-f4dbaf036963', 0.664, 'Pastel houses stacked on a cliff above the sea', 'm35', 5.6, '1/250', 400, 'Kodak Portra 400', 'The famous view, turned on its side. Vertical makes the drop feel real.'],
  ['rialto', '09', 'Rialto, seven in the morning', 'Venice', 'Italy', 45.438, 12.336, '2022-06-02', 'coastlines', 'travel', ['city', 'water'], '1523906834658-6e24ef2386f9', 0.66, 'The Rialto bridge over the Grand Canal in morning light', 'm35', 8, '1/125', 400, 'Kodak Portra 400', 'Delivery boats, not gondolas. Venice works before it performs.'],
  ['salute', '15', 'Salute from the Accademia', 'Venice', 'Italy', 45.431, 12.329, '2022-06-03', 'coastlines', 'travel', ['city', 'water'], '1514890547357-a9ee288728e0', 1.504, 'Domed basilica at the mouth of the Grand Canal at sunset', 'g45', 8, '1/200', 100, 'Digital', 'Two hundred people on the bridge, all facing the same way, all quiet for a minute.'],
  ['cannaregio', '16A', 'Cannaregio canal', 'Venice', 'Italy', 45.444, 12.33, '2022-06-04', 'coastlines', 'travel', ['city', 'water'], '1534113414509-0eec2bfb493f', 0.667, 'Narrow canal lined with faded houses and moored boats', 'm50', 4, '1/125', 400, 'Kodak Portra 400', 'Where the people who actually live in Venice hang their washing.'],

  // Home Light, Portugal
  ['tram', '01A', 'Tram 28, Graça', 'Lisbon', 'Portugal', 38.716, -9.13, '2025-01-22', 'home-light', 'travel', ['city'], '1585208798174-6cedd86e019a', 1.504, 'Yellow tram climbing a sunlit Lisbon street', 'm35', 5.6, '1/250', 400, 'Kodak Portra 400', 'The 28 passes my street every eleven minutes. It took four winters to get this one.'],
  ['alfama', '04A', 'Alfama rooftops', 'Lisbon', 'Portugal', 38.711, -9.13, '2025-01-25', 'home-light', 'travel', ['city'], '1536663815808-535e2280d2c2', 0.8, 'Terracotta rooftops of Alfama sloping down to the river', 'm50', 8, '1/250', 400, 'Kodak Portra 400', 'From the miradouro at Santa Luzia, where I take every new client on their first walk.'],
  ['comercio', '07A', 'Praça do Comércio', 'Lisbon', 'Portugal', 38.707, -9.137, '2025-02-02', 'home-light', 'travel', ['city'], '1548707309-dcebeab9ea9b', 1.504, 'Triumphal arch and arcades of a wide Lisbon square under blue sky', 'g23', 8, '1/250', 100, 'Digital', 'A Sunday in February with the square nearly empty and the river very loud.'],
  ['ribeira', '12A', 'Ribeira, Porto', 'Porto', 'Portugal', 41.140, -8.613, '2025-03-01', 'home-light', 'travel', ['city', 'water'], '1555881400-74d7acaacd8b', 1.504, 'Colourful riverside houses and boats on the Douro in Porto', 'm35', 8, '1/250', 100, 'Kodak Ektar 100', 'Shot from the lower deck of the bridge with trains rattling overhead.'],
  ['douro', '15A', 'Douro at dusk', 'Porto', 'Portugal', 41.137, -8.609, '2025-03-01', 'home-light', 'travel', ['city', 'water'], '1513735492246-483525079686', 1.77, 'The Douro river glowing orange at sunset below Porto', 'g45', 8, '1/15', 200, 'Digital', 'Same day, eleven hours later, from the other bank.'],
  ['sete-cidades', '33', 'Sete Cidades', 'São Miguel', 'Portugal', 37.86, -25.79, '2025-04-12', 'home-light', 'travel', ['mountain', 'water'], '1470071459604-3b5ec3a7fe05', 1.681, 'Green crater hills breaking through morning mist at sunrise', 'g45', 8, '1/250', 100, 'Digital', 'The Azores have one weather forecast: maybe. This was the maybe.'],

  // Portraits
  ['marta', 'P01', 'Marta', 'Sintra', 'Portugal', 38.80, -9.39, '2025-06-14', null, 'portrait', ['water'], '1438761681033-6461ffad8d80', 1.504, 'Woman with auburn hair beside a misty lake', 'g110', 2, '1/500', 100, 'Digital', 'Her grandmother\'s lake, an hour after a storm. We stopped talking and the frame happened.'],
  ['jonas', 'P02', 'Jonas', 'Copenhagen', 'Denmark', 55.676, 12.568, '2024-11-02', null, 'portrait', [], '1506794778202-cad84cf45f1d', 0.667, 'Man in a knit sweater against a dark background', 'm50', 1.4, '1/60', 400, 'Kodak Portra 400', 'A chef on his one day off, in the light from his own kitchen window.'],
  ['ines', 'P03', 'Inês', 'Comporta', 'Portugal', 38.38, -8.78, '2025-07-19', null, 'portrait', [], '1544005313-94ddf0286df2', 0.667, 'Woman in a striped shirt at golden hour', 'g110', 2, '1/1000', 100, 'Digital', 'Golden hour in the rice fields, with the mosquitoes politely waiting until we finished.'],
  ['lea', 'P04', 'Lea', 'Lisbon', 'Portugal', 38.71, -9.14, '2024-03-15', null, 'portrait', [], '1524504388940-b1c1722653e1', 0.667, 'Woman with long hair in soft window light', 'm90', 2.8, '1/125', 400, 'Kodak Portra 400', 'A cellist, photographed in the hallway of her building because the north light was perfect.'],
  ['clara', 'P05', 'Clara', 'Porto', 'Portugal', 41.15, -8.61, '2024-05-10', null, 'portrait', ['city'], '1517841905240-472988babdf9', 0.667, 'Woman in a denim jacket and grey hood laughing against a blue wall', 'm35', 2.8, '1/250', 400, 'Kodak Portra 400', 'She asked for something that did not look like a LinkedIn photo.'],
  ['sofia', 'P06', 'Sofia', 'Lisbon', 'Portugal', 38.71, -9.14, '2025-02-20', null, 'portrait', ['city'], '1529626455594-4ff0802cfb7e', 0.667, 'Woman with auburn hair looking away beside a blue wall', 'g110', 2.8, '1/250', 100, 'Digital', 'The blue wall belongs to a laundrette in Arroios. The owner charges in custard tarts.'],
  ['kwame', 'P07', 'Kwame', 'Cascais', 'Portugal', 38.697, -9.42, '2025-05-03', null, 'portrait', ['water'], '1521119989659-a83eee488004', 0.727, 'Man in an orange beanie and black jumper by the sea', 'm50', 2, '1/500', 400, 'Kodak Portra 400', 'An architect who wanted his portrait to feel like the coast he grew up on.'],
  ['ama', 'P08', 'Ama', 'Lisbon', 'Portugal', 38.71, -9.14, '2024-09-12', null, 'portrait', [], '1531123897727-8f129e1688ce', 0.667, 'Woman in a white shirt against a deep red wall', 'g110', 2, '1/400', 100, 'Digital', 'Author photo for her first novel. We chose the red together.'],
  ['rui', 'P09', 'Rui', 'Porto', 'Portugal', 41.15, -8.61, '2023-10-07', null, 'portrait', ['city'], '1504593811423-6dd665756598', 1.504, 'Man in a waistcoat and glasses on a city street', 'm35', 2.8, '1/250', 400, 'Kodak Portra 400', 'A barber, between appointments, on the street outside his shop.'],
  ['mei', 'P10', 'Mei', 'Lisbon', 'Portugal', 38.71, -9.14, '2025-03-28', null, 'portrait', [], '1534528741775-53994a69daeb', 0.8, 'Woman lit by soft blue light against a pale background', 'g110', 4, '1/125', 200, 'Digital', 'The only studio portrait in the archive: one window and a blue gel taped over it.'],
  ['nia', 'P11', 'Nia', 'Lisbon', 'Portugal', 38.71, -9.14, '2023-06-24', null, 'portrait', ['city'], '1517365830460-955ce3ccd263', 1.0, 'Woman with curly hair and sunglasses laughing on a sunny street', 'm50', 2, '1/500', 400, 'Kodak Portra 400', 'Santo António night, between the sardines and the fireworks.'],

  // Elsewhere
  ['wanaka', '33B', 'That tree, Lake Wanaka', 'Wanaka', 'New Zealand', -44.70, 169.13, '2022-08-20', null, 'travel', ['water'], '1494500764479-0c8f2919a3d8', 1.504, 'A lone tree standing in a still violet lake at dusk', 'g45', 11, '30s', 100, 'Digital', 'Possibly the most photographed tree in the world. I made peace with that and stayed for the dusk anyway.'],
  ['olympic', '19', 'Hoh forest in fog', 'Olympic Peninsula', 'USA', 47.80, -123.6, '2021-10-14', null, 'travel', ['mountain'], '1418065460487-3e41a6c84dc5', 1.504, 'Pine forest dissolving into fog', 'm50', 4, '1/125', 400, 'Kodak Portra 400', 'Fog turns a forest into layers. Every tree further back is one stop lighter.'],
  ['quiraing', '11', 'The Quiraing', 'Isle of Skye', 'United Kingdom', 57.63, -6.29, '2022-10-01', null, 'travel', ['mountain'], '1451337516015-6b6e9a44a8a3', 1.333, 'Green ridges and a winding road under a grey sky on Skye', 'm35', 8, '1/125', 400, 'Kodak Portra 400', 'Four seasons in one hour and a road that never stops turning.'],
  ['multnomah', '06', 'Multnomah Falls', 'Columbia River Gorge', 'USA', 45.576, -122.115, '2021-10-20', null, 'travel', ['water'], '1433086966358-54859d0ed716', 0.667, 'Tall waterfall with a stone footbridge in a green gorge', 'g45', 11, '1/2', 100, 'Digital', 'Half a second, and the bridge stays sharp while the water falls through it.'],
  ['monument', '26', 'Monument Valley', 'Monument Valley', 'USA', 36.998, -110.098, '2021-11-02', null, 'travel', ['desert'], '1509316785289-025f5b846b35', 1.515, 'Red sandstone buttes rising from a desert plain', 'm35', 11, '1/250', 100, 'Kodak Ektar 100', 'Shot with a Navajo guide who knew which ridge kept the light longest.'],
  ['oia', '13', 'Oia, morning', 'Santorini', 'Greece', 36.461, 25.376, '2022-09-12', null, 'travel', ['city', 'water'], '1530841377377-3ff06c0ca713', 1.504, 'White houses and blue domes above the Aegean', 'm35', 8, '1/500', 100, 'Kodak Ektar 100', 'Everyone comes for the sunset. The morning is empty and the blue is deeper.'],
  ['paris', '35', 'The Seine at blue hour', 'Paris', 'France', 48.858, 2.29, '2022-11-18', null, 'travel', ['city', 'night', 'water'], '1502602898657-3e91760cbb34', 1.504, 'The Eiffel Tower above the Seine at dusk', 'g45', 8, '2s', 100, 'Digital', 'A stopover between two flights, a tripod in hand luggage and forty minutes to spare.'],
];

export const FRAMES = RAW.map(r => {
  const [id, code, title, place, country, lat, lon, date, story, type, tags, img, ar, alt, lens, f, shutter, iso, film, note] = r;
  return {
    id, code, title, place, country, lat, lon, date, year: +date.slice(0, 4), story, type, tags, img, ar, alt, note,
    exif: { camera: lens.startsWith('g') ? GFX : M6, lens: L[lens], focal: FOCAL[lens], aperture: f, shutter, iso, film },
  };
});
export const frame = id => FRAMES.find(f => f.id === id);

// Routes: mode is how Teo travelled to that stop from the previous one.
export const STORIES = [
  {
    id: 'the-long-walk', title: 'The Long Walk', region: 'Kyoto to Tokyo on foot', country: 'Japan',
    dates: 'March to April 2023', year: 2023, days: 31, km: 512, frames: 28, rolls: 19, cover: 'higashiyama', hero: 'higashiyama',
    lede: 'Thirty-one days along the old Tōkaidō road, from the temples of Higashiyama to the bridge at Nihonbashi, with one camera, nineteen rolls and the wrong shoes.',
    intro: [
      'The Tōkaidō was the road between Kyoto and Edo, walked for three hundred years by lords, monks and postmen. Most of it is now a highway. Some of it is still a footpath through cedar forest, and some of it is a rice-field verge where a farmer will stop you to ask where you are going and then refuse to believe the answer.',
      'I walked it with my partner Ana in the spring of 2023, carrying the Leica, a bag of CineStill for the cities and Portra for everything else. The rule was simple: no trains, one frame per hour at most, and stop wherever the light says so.',
    ],
    stops: [
      { name: 'Kyoto', lat: 35.0, lon: 135.77, day: 1, km: 0, mode: 'start' },
      { name: 'Ōtsu', lat: 35.0, lon: 135.86, day: 3, km: 14, mode: 'walk' },
      { name: 'Seki', lat: 34.85, lon: 136.39, day: 7, km: 86, mode: 'walk' },
      { name: 'Kuwana', lat: 35.06, lon: 136.68, day: 10, km: 133, mode: 'walk' },
      { name: 'Hamamatsu', lat: 34.71, lon: 137.73, day: 16, km: 250, mode: 'walk' },
      { name: 'Shizuoka', lat: 34.97, lon: 138.38, day: 20, km: 330, mode: 'walk' },
      { name: 'Fujiyoshida', lat: 35.49, lon: 138.80, day: 23, km: 398, mode: 'walk' },
      { name: 'Hakone', lat: 35.20, lon: 139.02, day: 26, km: 440, mode: 'walk' },
      { name: 'Tokyo', lat: 35.684, lon: 139.774, day: 31, km: 512, mode: 'walk' },
    ],
    chapters: [
      { stop: 0, title: 'Kilometre zero', when: '20 to 23 March', text: 'Three days in Kyoto to break in the shoes, which did not work. We left from the Sanjō bridge at six in the morning, the traditional start of the road, with a list of thirty-one towns and no bookings after the first week.', frames: ['higashiyama', 'inari', 'pontocho'] },
      { stop: 2, title: 'Cedar and rain', when: 'Days 4 to 9', text: 'The Suzuka pass is the oldest stretch still on foot: stone paving worn into steps, cedars tall enough to close the sky. It rained for five days. Portra forgives a lot, and the forest looked better wet.', frames: ['yasaka'] },
      { stop: 5, title: 'The flat middle', when: 'Days 10 to 20', text: 'Nobody writes about the middle of a long walk. Car parks, convenience stores, a bridge over a river that takes forty minutes to cross. I shot less here and listened more. Ana kept a list of every vending machine we passed: 1,904.', frames: [] },
      { stop: 6, title: 'A detour for a mountain', when: 'Days 21 to 24', text: 'Fuji hid behind cloud for three days. We left the road for Fujiyoshida, climbed the 398 steps to Chūreitō twice, and on the second evening the mountain came out for forty minutes, with the cherry trees one day from peak.', frames: ['chureito', 'fuji-sakura'] },
      { stop: 7, title: 'Glass at Hakone', when: 'Days 25 to 27', text: 'The old checkpoint town on Lake Ashi, where travellers once showed papers to cross. I put a ten-stop filter on the GFX for the first time on the trip and flattened the lake into a mirror for the torii.', frames: ['hakone'] },
      { stop: 8, title: 'Nihonbashi, and the pinball machine', when: 'Days 28 to 31', text: 'After three weeks of quiet, Tokyo arrived all at once. We walked the last kilometre at midnight under neon, touched the bridge at Nihonbashi where every distance in Japan is measured from, and then slept for fourteen hours.', frames: ['shinjuku', 'shibuya', 'kabukicho', 'meguro', 'yanaka', 'tokyo-tower'] },
    ],
    kit: [['Cameras', 'Leica M6, Fujifilm GFX 50R'], ['Lenses', '35mm, 50mm, 45mm, 110mm'], ['Film', 'Kodak Portra 400 (11 rolls), CineStill 800T (8 rolls)'], ['Walked', '512 km in 31 days, 680,000 steps'], ['Weight carried', '9.4 kg including film']],
    book: { pages: 96, copies: 150, sold: 118, price: 68, binding: 'Japanese stab binding, linen cover' },
  },
  {
    id: 'salt-and-stone', title: 'Salt & Stone', region: 'Morocco and Egypt', country: 'Morocco, Egypt',
    dates: 'February to March 2024', year: 2024, days: 26, km: 2140, frames: 42, rolls: 14, cover: 'caravan', hero: 'caravan',
    lede: 'Four weeks between two deserts, from the Atlas in winter to Giza before the gates open, about the oldest stone and the slowest light.',
    intro: [
      'Salt & Stone began as a hotel commission in Marrakech and turned into the longest trip I have taken without a plan. I followed the old salt and caravan routes east to the dunes of Erg Chebbi, north to the medina in Fes, and then flew to Cairo to finish where stone gets as old as it gets.',
      'Desert light is hard. It is either too much or gone. Most of these frames were made in the twenty minutes on either side of the sun touching the horizon, and the rest in the shade of courtyards.',
    ],
    stops: [
      { name: 'Marrakech', lat: 31.63, lon: -7.99, day: 1, km: 0, mode: 'start' },
      { name: 'Aït Benhaddou', lat: 31.05, lon: -7.13, day: 5, km: 190, mode: 'drive' },
      { name: 'Erg Chebbi', lat: 31.10, lon: -4.01, day: 8, km: 560, mode: 'drive' },
      { name: 'Fes', lat: 34.03, lon: -5.00, day: 14, km: 1020, mode: 'drive' },
      { name: 'Cairo', lat: 30.04, lon: 31.24, day: 19, km: 2120, mode: 'flight' },
      { name: 'Giza', lat: 29.98, lon: 31.13, day: 22, km: 2140, mode: 'drive' },
    ],
    chapters: [
      { stop: 0, title: 'The commission', when: '9 to 13 February', text: 'Five days photographing a riad for Casa Maré Hotels, then a free afternoon on the roof watching the Atlas turn pink behind the Koutoubia. That evening I extended the trip by three weeks.', frames: ['koutoubia'] },
      { stop: 2, title: 'Sand that moves', when: '16 to 19 February', text: 'Hassan has guided camel trains at Erg Chebbi for thirty years and knows exactly which ridge holds the light longest. He walked the caravan along it twice so I could get the spacing right. The dunes rebuilt themselves every night.', frames: ['caravan', 'dunes'] },
      { stop: 3, title: 'Inside the walls', when: '22 to 27 February', text: 'Fes el-Bali has nine thousand alleys and no straight lines. I stopped trying to navigate and photographed courtyards instead: tiled fountains, carved cedar, light falling from small square holes in the roof.', frames: ['fes'] },
      { stop: 4, title: 'Dust as a filter', when: '1 to 3 March', text: 'Cairo from the Citadel walls at four in the afternoon, when the dust in the air turns the whole city into a soft-focus painting of itself.', frames: ['cairo'] },
      { stop: 5, title: 'Before the gates open', when: '4 to 6 March', text: 'Three mornings at Giza, arriving before the ticket office to photograph the plateau empty. The riders were a gift on the second day; the Sphinx was best side on, from a rooftop across the road.', frames: ['giza', 'pyramid', 'sphinx'] },
    ],
    kit: [['Cameras', 'Fujifilm GFX 50R, Leica M6'], ['Lenses', '45mm, 110mm, 250mm, 35mm, 50mm, 90mm'], ['Film', 'Kodak Ektar 100 (6 rolls), Portra 400 (8 rolls)'], ['Travelled', '2,140 km by road and air'], ['Sand found in camera', 'Still, eight months later']],
    book: { pages: 112, copies: 150, sold: 141, price: 72, binding: 'Swiss binding, sand-coloured cloth' },
  },
  {
    id: 'blue-hour-north', title: 'Blue Hour, North', region: 'Iceland and Norway', country: 'Iceland, Norway',
    dates: 'November 2023 to March 2024', year: 2024, days: 34, km: 3480, frames: 36, rolls: 12, cover: 'aurora', hero: 'stokksnes',
    lede: 'Three winter trips to the places where the sun barely rises, made almost entirely in the hour of blue that comes before and after it.',
    intro: [
      'In the far north in winter, the day is mostly twilight. The sun skims the horizon for a few hours and the rest is a long, cold, beautiful blue. I went three times: southern Iceland in November, the Norwegian fjords in January and Senja, above the Arctic Circle, in March.',
      'Batteries die, film becomes brittle and fingers stop working at minus eighteen. The pictures in this series are slow ones: tripods, long exposures, and a lot of standing still.',
    ],
    stops: [
      { name: 'Reykjavík', lat: 64.146, lon: -21.94, day: 1, km: 0, mode: 'start' },
      { name: 'Seljalandsfoss', lat: 63.616, lon: -19.99, day: 3, km: 130, mode: 'drive' },
      { name: 'Fjaðrárgljúfur', lat: 63.77, lon: -18.17, day: 5, km: 260, mode: 'drive' },
      { name: 'Stokksnes', lat: 64.25, lon: -14.97, day: 8, km: 520, mode: 'drive' },
      { name: 'Åndalsnes', lat: 62.567, lon: 7.687, day: 15, km: 2100, mode: 'flight' },
      { name: 'Senja', lat: 69.3, lon: 17.3, day: 28, km: 3480, mode: 'flight' },
    ],
    chapters: [
      { stop: 0, title: 'A long morning', when: 'November, Iceland', text: 'The sun rose at ten past ten and set at four. In between, the light never got higher than the rooftops of Reykjavík, which meant every street was lit like a stage set all day.', frames: ['reykjavik'] },
      { stop: 2, title: 'Water and moss', when: 'November, the south coast', text: 'Waterfalls in November mean spray that freezes on the lens. I carried six microfibre cloths and used all of them. The canyon at Fjaðrárgljúfur was shot lying flat at the edge, with Ana holding my belt.', frames: ['seljalandsfoss', 'canyon'] },
      { stop: 3, title: 'The black beach', when: 'November, Stokksnes', text: 'The Vestrahorn reflects in the tide pools for about an hour after high water. The tide does not wait for you to finish composing.', frames: ['stokksnes'] },
      { stop: 4, title: 'Four hours of daylight', when: 'January, Romsdalen', text: 'In the fjords in January the sun never clears the mountains. The valley stays in shadow and the light comes from the sky alone, blue from end to end.', frames: ['romsdalen'] },
      { stop: 5, title: 'Above the circle', when: 'March, Senja', text: 'By March the sun is back and the aurora has not left yet. A family drove up to watch the sunset at Bergsbotn and raised a flag for it. Four hours later the sky turned green.', frames: ['senja-flag', 'aurora'] },
    ],
    kit: [['Cameras', 'Fujifilm GFX 50R, Leica M6'], ['Lenses', '23mm, 45mm, 35mm, 50mm'], ['Film', 'Kodak Portra 400 (12 rolls)'], ['Coldest frame', 'Minus 18 °C, Senja'], ['Longest exposure', '15 seconds, aurora']],
    book: { pages: 88, copies: 120, sold: 77, price: 64, binding: 'Exposed spine, blue-grey board' },
  },
  {
    id: 'last-light', title: 'Last Light', region: 'The Dolomites', country: 'Italy',
    dates: 'September to October 2025', year: 2025, days: 16, km: 410, frames: 30, rolls: 9, cover: 'giau', hero: 'giau',
    lede: 'Sixteen autumn days among the pale mountains of the Dolomites, chasing the minutes when the rock turns the colour of embers.',
    intro: [
      'Dolomite limestone does something no other mountain does: in the last light of the day it glows, first gold, then pink, then a deep ember red. The locals call it enrosadira. It lasts a few minutes and you cannot predict whether it will happen.',
      'I spent sixteen days moving between passes, lakes and huts, setting up every evening and getting it perhaps five times. This is the newest series and the opening frame of this website.',
    ],
    stops: [
      { name: 'Lago di Braies', lat: 46.694, lon: 12.085, day: 1, km: 0, mode: 'start' },
      { name: 'Cortina', lat: 46.54, lon: 12.14, day: 4, km: 48, mode: 'drive' },
      { name: 'Passo Giau', lat: 46.483, lon: 12.054, day: 8, km: 112, mode: 'walk' },
      { name: 'Sass Pordoi', lat: 46.488, lon: 11.81, day: 11, km: 190, mode: 'drive' },
      { name: 'Val di Funes', lat: 46.64, lon: 11.70, day: 13, km: 290, mode: 'drive' },
      { name: 'Lago di Carezza', lat: 46.41, lon: 11.575, day: 16, km: 410, mode: 'drive' },
    ],
    chapters: [
      { stop: 0, title: 'Before the boats', when: '27 September', text: 'Lago di Braies at seven in the morning, before the rowing boats are unchained and the car park fills. The water is the colour of a glacier because that is what it is.', frames: ['braies'] },
      { stop: 1, title: 'Night walks', when: '29 September to 2 October', text: 'Above Cortina the sky is dark enough for the Milky Way. I walked up at three, counted to twenty for every frame, and came down for breakfast at nine.', frames: ['cortina-night'] },
      { stop: 2, title: 'Enrosadira', when: '4 October', text: 'Five evenings on Passo Giau. Four of them grey. On the fifth, the Ra Gusela lit up for nine minutes and I made this website\'s first frame on a roll of Ektar.', frames: ['giau'] },
      { stop: 3, title: 'Above the cloud', when: '7 October', text: 'A temperature inversion filled every valley with cloud overnight. From Sass Pordoi the peaks looked like islands.', frames: ['inversion'] },
      { stop: 5, title: 'The last roll', when: '9 to 11 October', text: 'A long lens into the sun in Val di Funes, and then rain. The last roll of the trip was shot at Lago di Carezza between two buses.', frames: ['funes', 'carezza'] },
    ],
    kit: [['Cameras', 'Leica M6, Fujifilm GFX 50R'], ['Lenses', '35mm, 23mm, 110mm, 250mm'], ['Film', 'Kodak Ektar 100 (5 rolls), Portra 400 (4 rolls)'], ['Evenings waited', '16'], ['Evenings that glowed', '5']],
    book: { pages: 72, copies: 120, sold: 31, price: 62, binding: 'Lay-flat, rust linen' },
  },
  {
    id: 'coastlines', title: 'Coastlines', region: 'Liguria and the Venetian lagoon', country: 'Italy',
    dates: 'May to June 2022', year: 2022, days: 24, km: 690, frames: 31, rolls: 10, cover: 'manarola', hero: 'salute',
    lede: 'Two Italian coasts, one on each side of the country, photographed in the early summer when the water is warm enough for the locals and too cold for the visitors.',
    intro: [
      'Coastlines is a study of towns that live with their back to the mountains and their face to the water. On the Ligurian side: Camogli, Bonassola and the five villages of the Cinque Terre. On the Adriatic: Venice and the islands of its lagoon, early in the morning when the city still works for itself.',
      'I shot mostly Portra and a little digital for blue hour, and tried to make each place look like the morning after a party rather than the party.',
    ],
    stops: [
      { name: 'Camogli', lat: 44.35, lon: 9.15, day: 1, km: 0, mode: 'start' },
      { name: 'Bonassola', lat: 44.183, lon: 9.584, day: 4, km: 46, mode: 'train' },
      { name: 'Vernazza', lat: 44.135, lon: 9.683, day: 7, km: 58, mode: 'walk' },
      { name: 'Manarola', lat: 44.107, lon: 9.728, day: 9, km: 64, mode: 'walk' },
      { name: 'Venice', lat: 45.438, lon: 12.335, day: 15, km: 620, mode: 'train' },
      { name: 'Burano', lat: 45.485, lon: 12.417, day: 21, km: 690, mode: 'boat' },
    ],
    chapters: [
      { stop: 1, title: 'The evening swim', when: 'May, Bonassola', text: 'Everybody in Bonassola swims at seven in the evening, the old men first. The sun sets straight into the bay at that time of year.', frames: ['bonassola'] },
      { stop: 2, title: 'The five villages', when: 'May, Cinque Terre', text: 'I walked the coastal path between the villages each day and came back each evening to wait for the windows to light. Manarola, I decided, looks better turned on its side.', frames: ['vernazza', 'manarola'] },
      { stop: 4, title: 'Venice at work', when: 'June, Venice', text: 'At seven in the morning the Grand Canal belongs to delivery boats, rubbish barges and people going to work. By ten it belongs to everyone else. I shot the first three hours of every day for a week.', frames: ['rialto', 'salute', 'cannaregio'] },
    ],
    kit: [['Cameras', 'Leica M6, Fujifilm GFX 50R'], ['Lenses', '35mm, 50mm, 45mm'], ['Film', 'Kodak Portra 400 (10 rolls)'], ['Swims', '19'], ['Gondola rides', 'None']],
    book: { pages: 80, copies: 150, sold: 150, price: 58, binding: 'Sewn softcover, sea-green' },
  },
  {
    id: 'home-light', title: 'Home Light', region: 'Lisbon, Porto and the Azores', country: 'Portugal',
    dates: 'January to April 2025', year: 2025, days: 41, km: 1960, frames: 34, rolls: 13, cover: 'tram', hero: 'tram',
    lede: 'A winter spent photographing my own country as if I had just arrived: Lisbon, Porto, and one green island in the middle of the Atlantic.',
    intro: [
      'After ten years of photographing other people\'s countries I realised I had almost no pictures of my own. Home Light is the correction. I gave myself one winter and one rule: photograph Lisbon the way I would photograph Kyoto.',
      'Portuguese winter light is low, clean and warm, bouncing off the river and the white limestone pavements. It turned out to be the best light I have ever had on my doorstep.',
    ],
    stops: [
      { name: 'Lisbon', lat: 38.716, lon: -9.13, day: 1, km: 0, mode: 'start' },
      { name: 'Porto', lat: 41.14, lon: -8.61, day: 22, km: 313, mode: 'train' },
      { name: 'São Miguel', lat: 37.86, lon: -25.79, day: 36, km: 1960, mode: 'flight' },
    ],
    chapters: [
      { stop: 0, title: 'Twenty-one days in Lisbon', when: 'January and February', text: 'The 28 tram passes my street every eleven minutes. I photographed it for four winters before this one worked. The rooftops of Alfama are where I take every new portrait client on our first walk.', frames: ['tram', 'alfama', 'comercio'] },
      { stop: 1, title: 'Porto, both banks', when: 'March', text: 'One day, two frames, eleven hours apart: Ribeira from the lower deck of the Dom Luís bridge in the morning, and the Douro from the Gaia side as the sun went down.', frames: ['ribeira', 'douro'] },
      { stop: 2, title: 'Maybe weather', when: 'April, São Miguel', text: 'The Azores have one forecast: maybe. Five mornings at the crater rim of Sete Cidades in cloud, and on the sixth the hills came through the mist for ten minutes.', frames: ['sete-cidades'] },
    ],
    kit: [['Cameras', 'Leica M6, Fujifilm GFX 50R'], ['Lenses', '35mm, 50mm, 23mm, 45mm'], ['Film', 'Kodak Portra 400 (9 rolls), Ektar 100 (4 rolls)'], ['Pastéis de nata', 'Too many to count'], ['Days of rain', '17']],
    book: { pages: 84, copies: 150, sold: 52, price: 60, binding: 'Sewn hardcover, azulejo blue' },
  },
];
export const story = id => STORIES.find(s => s.id === id);

// Prints. Sizes are by long edge; the short edge follows the photo's ratio.
export const SIZES = [
  { id: 's', label: 'Small', long: 40, price: 180 },
  { id: 'm', label: 'Medium', long: 60, price: 320 },
  { id: 'l', label: 'Large', long: 90, price: 560 },
  { id: 'xl', label: 'Grand', long: 120, price: 890 },
];
export const PAPERS = [
  { id: 'rag', label: 'Photo Rag 308', note: 'Matte cotton, soft blacks, the gallery standard', add: 0 },
  { id: 'baryta', label: 'Baryta Prestige 340', note: 'Satin fibre, deep blacks, closest to a darkroom print', add: 0.12 },
];
export const FRAMINGS = [
  { id: 'none', label: 'Unframed', note: 'Rolled in a tube with tissue', prices: { s: 0, m: 0, l: 0, xl: 0 }, color: null },
  { id: 'oak', label: 'Natural oak', note: 'Solid oak, white mat, museum glass', prices: { s: 120, m: 170, l: 260, xl: 360 }, color: '#b48a5a' },
  { id: 'black', label: 'Black ash', note: 'Stained ash, white mat, museum glass', prices: { s: 120, m: 170, l: 260, xl: 360 }, color: '#1b1a19' },
];
export const SHIPPING = [
  { id: 'pt', label: 'Portugal', price: 0, days: '2 to 4 days' },
  { id: 'eu', label: 'European Union', price: 25, days: '4 to 7 days' },
  { id: 'uk', label: 'UK and Switzerland', price: 45, days: '5 to 8 days' },
  { id: 'world', label: 'Rest of the world', price: 60, days: '7 to 12 days' },
];

export const PRINTS = [
  { id: 'enrosadira', frame: 'giau', edition: 25, sold: 9, released: 2025, text: 'The opening frame of the site and of Last Light. The Ra Gusela at the peak of enrosadira, nine minutes after a week of grey evenings.' },
  { id: 'braies-seven', frame: 'braies', edition: 25, sold: 14, released: 2025, text: 'Turquoise glacier water and a single chained boat, made before the lake woke up. Prints with very clean, cool whites.' },
  { id: 'caravan', frame: 'caravan', edition: 25, sold: 21, released: 2024, text: 'Hassan\'s caravan crossing a ridge at Erg Chebbi. The best-selling print in the archive, now close to its last copies.' },
  { id: 'higashiyama', frame: 'higashiyama', edition: 25, sold: 17, released: 2023, text: 'Kilometre zero of The Long Walk: a lantern-lit lane towards the Yasaka pagoda, on Portra 400.' },
  { id: 'aurora-senja', frame: 'aurora', edition: 25, sold: 11, released: 2024, text: 'Fifteen seconds at minus eighteen. Deep blacks make this one sing on Baryta paper.' },
  { id: 'seljalandsfoss', frame: 'seljalandsfoss', edition: 25, sold: 6, released: 2023, text: 'A quarter-second waterfall at sunset in southern Iceland, wide and quiet.' },
  { id: 'hakone-glass', frame: 'hakone', edition: 25, sold: 8, released: 2023, text: 'A ten-stop exposure flattening Lake Ashi into glass around the Hakone torii.' },
  { id: 'wanaka', frame: 'wanaka', edition: 25, sold: 19, released: 2022, text: 'Thirty seconds of dusk on Lake Wanaka. Violet, still and very simple.' },
  { id: 'manarola', frame: 'manarola', edition: 25, sold: 12, released: 2022, text: 'Manarola stacked on its cliff, turned vertical so the drop to the sea feels real.' },
  { id: 'inversion', frame: 'inversion', edition: 25, sold: 3, released: 2025, text: 'The Dolomites as islands in a sea of cloud, seen from Sass Pordoi at sunrise.' },
  { id: 'stokksnes', frame: 'stokksnes', edition: 25, sold: 10, released: 2023, text: 'The Vestrahorn reflected in the tide pools of a black-sand beach, minutes before the tide came back.' },
  { id: 'night-cortina', frame: 'cortina-night', edition: 25, sold: 5, released: 2025, text: 'The Milky Way above Cortina, three hours before sunrise. Twenty seconds at f/4.' },
];
export const print = id => PRINTS.find(p => p.id === id);
export const printForFrame = fid => PRINTS.find(p => p.frame === fid);

/** Print dimensions in cm for a size id and photo aspect ratio. */
export function printDims(sizeId, ar) {
  const s = SIZES.find(x => x.id === sizeId);
  const short = Math.round(s.long / Math.max(ar, 1 / ar));
  return ar >= 1 ? [s.long, short] : [short, s.long];
}
export function printPrice(sizeId, paperId, framingId) {
  const s = SIZES.find(x => x.id === sizeId), p = PAPERS.find(x => x.id === paperId), f = FRAMINGS.find(x => x.id === framingId);
  return Math.round(s.price * (1 + p.add) / 5) * 5 + f.prices[sizeId];
}

export const PACKAGES = [
  { id: 'walk', name: 'Portrait walk', price: 650, hours: 2, frames: '30 to 40', delivery: '10 days', text: 'Two unhurried hours on foot in Lisbon, Sintra or Cascais. One person, or two who belong together.', includes: ['A 15-minute call to plan the place and the light', 'Two hours on location', '30 to 40 edited frames in a private gallery', 'One 30 × 40 cm print of your favourite'] },
  { id: 'golden', name: 'Golden hour', price: 890, hours: 3, frames: '50 to 60', delivery: '10 days', text: 'Three hours timed around sunset, with a second location for blue hour. Couples, families, small groups.', includes: ['Location scouting at the same hour, the day before', 'Three hours across two locations', '50 to 60 edited frames', 'Two 40 × 60 cm prints on Photo Rag'] },
  { id: 'travel', name: 'Travel session', price: 1800, hours: 8, frames: '120 or more', delivery: '3 weeks', text: 'A full day anywhere in the world, for a trip, a move, an anniversary or a family you want to remember properly.', includes: ['A full day, sunrise to blue hour', '120 or more edited frames', 'A 40-page hand-bound book of the day', 'Travel billed at cost, no markup'] },
];

export const TESTIMONIALS = [
  { quote: 'We had never had a photograph of the three of us that did not look posed. Teo walked us around Alfama for two hours, talked to our daughter about pigeons, and somewhere in there the pictures happened.', name: 'Helena and Duarte Faria', context: 'Golden hour session, Lisbon, May 2025' },
  { quote: 'I commissioned Teo for a hotel story in Marrakech and got a body of work I am still using two years later. He sees the building at the hour it was designed for.', name: 'Joana Reis', context: 'Creative director, Casa Maré Hotels' },
  { quote: 'The caravan print hangs over our dining table. Guests always ask where it is from, and I always tell them about the man who walked his camels twice.', name: 'Martin Lindqvist', context: 'Print collector, Stockholm, edition 14 of 25' },
  { quote: 'He sent a contact sheet three days after the shoot and let me pick. Nobody had ever asked me which version of my own face I liked.', name: 'Ama Owusu', context: 'Author portrait, Lisbon, September 2024' },
];

export const FAQ = [
  ['Where do sessions take place?', 'Most sessions happen in Lisbon, Sintra, Cascais and Comporta. Travel sessions can be anywhere: I have photographed families in Kyoto, Copenhagen and Cape Town. Travel is billed at cost.'],
  ['What happens if it rains?', 'We move the session to the next free date at no charge, or shoot anyway if you like the mood. Some of my favourite portraits were made in the ten minutes after a storm.'],
  ['How do you choose the time?', 'Sessions are planned around the sun, not the clock. The booking planner shows sunrise, sunset and golden hour for the exact date, and I scout the location at the same hour the day before.'],
  ['Do I get every photograph?', 'You get a contact sheet of the whole session within three days and choose your favourites with me. The edited set follows within ten days, in a private online gallery you can download from for a year.'],
  ['Can I bring outfits, pets or grandparents?', 'Please do. Bring two outfits at most, nothing with big logos. Dogs are welcome on every session; cats have so far declined.'],
  ['How do I pay?', 'A 30% deposit reserves the date, and the rest is due on the day. You receive a secure payment link by email after we confirm the booking together.'],
];

export const PRESS = [
  ['Atlas Quarterly', 'Twelve-page portfolio, The Long Walk', 2024],
  ['Northbound', 'Cover story, Blue Hour, North', 2024],
  ['Casa Maré Hotels', 'Brand photography for five hotels', '2023 to 2025'],
  ['Slow Road', 'Column, Photographs from the middle of the walk', 2023],
  ['Lisbon Photo Days', 'Group exhibition, Home Light', 2025],
];

export const TIMELINE = [
  [2013, 'A borrowed Pentax in Porto', 'My uncle\'s camera and a box of expired film. The first roll came back almost entirely black, with one good frame of my grandmother.'],
  [2015, 'First commission', 'A small Lisbon restaurant needed photographs and could not afford a professional. I was cheaper than that.'],
  [2017, 'Atlas Quarterly', 'A photo editor found my work through a friend and sent me to the Azores for four days. I have shot for them every year since.'],
  [2019, 'The studio on Rua das Flores', 'A former bookbinder\'s workshop in Chiado, with north light and a hand press I now use for the series books.'],
  [2023, 'The Long Walk', '512 km from Kyoto to Tokyo on foot. The first hand-bound book sold out its first printing in six weeks.'],
  [2025, 'Last Light', 'Sixteen days in the Dolomites, and the frame that opens this website.'],
];

export const KIT = [
  ['Leica M6', 'Film rangefinder, bought used in 2016. Most of the travel work and every film portrait.', '1516035069371-29a1b244cc32'],
  ['Fujifilm GFX 50R', 'Medium format digital for night, long exposures and anything that needs a tripod.', '1510127034890-ba27508e9f1c'],
  ['Film', 'Kodak Portra 400 for people, Ektar 100 for landscapes, CineStill 800T for cities after dark.', '1452587925148-ce544e77e70d'],
];

// availability seed for the booking calendar: days of the month that are already taken
export const BOOKED = [3, 7, 8, 12, 15, 19, 22, 23, 27];

export const PRINT_FAQ = [
  ['How are the prints made?', 'Every print is made in the studio on an Epson SC-P9500 with pigment inks, on Hahnemühle Photo Rag or Baryta Prestige. I proof each one at the final size, then sign and number it in pencil on the front margin.'],
  ['How long does delivery take?', 'Unframed prints leave the studio within five working days, framed prints within ten. Delivery times per region are listed above, and every parcel is tracked and insured.'],
  ['How are they packed?', 'Unframed prints travel rolled in acid-free tissue inside a 10 cm tube. Framed prints travel in a wooden crate with corner protectors; the crate is yours to keep or send back free of charge.'],
  ['How should I hang and care for a print?', 'Away from direct sun and radiators. Museum glass blocks 99% of UV light, so framed prints can live in a bright room. Unframed prints should be handled with clean, dry hands, by the edges.'],
  ['What happens when an edition sells out?', 'It is closed for good. Each frame is printed in one edition of 25 across all sizes, plus two artist proofs that stay with the studio.'],
  ['Can I return a print?', 'Within 30 days, in its original packing, for a full refund. Framed prints are collected from your door at no cost within the EU.'],
];
