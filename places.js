/* ============================================================================
   When To Go: places inside a country.
   Big countries are not one climate. Each entry here gives a country a set of
   cities or areas with their own climate normals (rated by the same engine as
   the hub city) and a typical backpacker route, as travel guides describe it.
   The world map draws the cities as a heat layer when you zoom in, and the
   country page gets a city map, a city by month grid and the route map.

   Keyed by ISO 3166-1 numeric, like data.js. A city with hub: true reuses the
   hub-city normals from data.js so the numbers never drift apart.

   hi = avg daily high (C), lo = avg daily low (C), pr = avg monthly precip
   (mm), twelve values each, January to December. Rounded to whole numbers,
   as in data.js. Normals are 1991 to 2020 where published (DWD for Germany,
   HNMS for Greece, JMA for Japan, PAGASA for the Philippines), cross-checked against climate-data.org, Weather Spark and
   climatestotravel.com summaries. Treat as planning figures, not a forecast.

   Routes follow the loops most backpacker guides describe (see the sources
   list on each route). Nights are typical, not prescriptive.
   ========================================================================= */
const PLACES = {
  // KMI/IRM municipal climate statistics, 1991–2020.
  56: { cities: [
    { name: 'Brussels', lat: 50.8466, lng: 4.3528, area: 'Central Belgium', hub: true, source: { provider: 'Royal Meteorological Institute of Belgium', period: '1991–2020', url: 'https://opendata.meteo.be/ftp/climate/climate_statistics/climate_INS21004_9120_nl.pdf' } },
    { name: 'Ostend', lat: 51.228, lng: 2.918, area: 'North Sea coast', hi: [6.8,7.5,10.2,13.5,16.6,19.3,21.5,21.9,19.3,15.1,10.5,7.3], lo: [1.4,1.3,2.9,4.8,8.6,11.5,13.4,13.2,10.7,7.8,4.7,2.2], pr: [62.1,56.2,47.3,40.6,53.9,62.5,67.6,83.6,74,79.7,87.6,85.8], source: { provider: 'Royal Meteorological Institute of Belgium', period: '1991–2020', url: 'https://opendata.meteo.be/ftp/climate/climate_statistics/climate_INS35013_9120_nl.pdf' } },
    { name: 'Liège', lat: 50.6326, lng: 5.5797, area: 'Eastern Belgium', hi: [6.4,7.3,11.1,15.4,19,22,24.1,23.9,20.1,15.4,10.2,6.8], lo: [1.1,1.1,3.1,5.5,9.4,12.5,14.5,14.1,11.1,8,4.5,2], pr: [72.2,65.9,60.1,52.7,67.7,78.6,78.9,85.2,67.5,67.4,68.3,89.1], source: { provider: 'Royal Meteorological Institute of Belgium', period: '1991–2020', url: 'https://opendata.meteo.be/ftp/climate/climate_statistics/climate_INS62063_9120_nl.pdf' } },
  ] },
  // Cyprus Department of Meteorology / WMO 1991–2020 stations, via NOAA NCEI.
  196: { cities: [
    { name: 'Nicosia (Athalassa)', lat: 35.1408, lng: 33.3967, area: 'Central plain', hub: true, source: { provider: 'Cyprus Department of Meteorology via WMO', period: '1991–2020', url: 'https://www.nodc.noaa.gov/archive/arc0216/0253808/1.1/data/0-data/Region-6-WMO-Normals-9120/Cyprus/CSV/AthalassaRadiosonde_17607.csv' } },
    { name: 'Larnaka Airport', lat: 34.8733, lng: 33.6172, area: 'South-east coast', hi: [17.1,17.5,19.9,23,27,30.6,33,33.3,31.4,28.3,23.3,18.9], lo: [7.8,7.6,9.1,12.1,16.4,20.1,22.6,23,20.6,17.5,13.2,9.7], pr: [83.2,47.4,30.3,15.8,11.5,2.1,0.7,0.4,5.2,16,42,95.4], source: { provider: 'Cyprus Department of Meteorology via WMO', period: '1991–2020', url: 'https://www.nodc.noaa.gov/archive/arc0216/0253808/1.1/data/0-data/Region-6-WMO-Normals-9120/Cyprus/CSV/LarnakaAirport_17609.csv' } },
    { name: 'Pafos Airport', lat: 34.718, lng: 32.485, area: 'West coast', hi: [17.3,17.6,19.2,21.8,24.9,28.1,30.4,31,29.4,27,23.1,19.3], lo: [8.6,8.5,9.6,11.9,15.2,18.5,21,21.7,19.8,17.2,13.4,10.4], pr: [89.5,60.1,34.5,15.2,11.1,1.6,0.2,0.1,4.2,21.7,57.5,97.6], source: { provider: 'Cyprus Department of Meteorology via WMO', period: '1991–2020', url: 'https://www.nodc.noaa.gov/archive/arc0216/0253808/1.1/data/0-data/Region-6-WMO-Normals-9120/Cyprus/CSV/PafosAirport_17600.csv' } },
  ] },
  // Sarajevo and Mostar: FHMZ observations distributed by WMO, 1991–2020.
  70: { cities: [
    { name: 'Sarajevo', lat: 43.87, lng: 18.43, area: 'Sarajevo basin', hub: true, hi: [4.1,6.6,11.5,16.5,21.4,25.4,27.8,28.3,22.5,17.3,10.6,4.3], lo: [-2.9,-1.9,1.4,5.1,9,12.6,14.2,14.3,10.4,6.5,2.8,-1.7], pr: [68.3,67.3,66.7,78.1,88.7,87.8,75.1,62.9,89.3,91.4,84.9,89], source: { provider: 'FHMZ via WMO', period: '1991–2020', url: 'https://worldweather.wmo.int/en/json/13_en.json' } },
    { name: 'Mostar', lat: 43.33, lng: 17.8, area: 'Herzegovina', hi: [9.3,11.6,15.8,20.1,25.1,29.8,32,33.5,27.2,21.5,15.1,10.1], lo: [2.7,3.4,6.2,9.3,13.5,17.4,20,20.3,15.8,11.7,7.5,3.9], pr: [142.3,125.3,118.8,122.8,92.6,70.6,55.9,58.1,137.2,151,188.8,181.4], source: { provider: 'FHMZ via WMO', period: '1991–2020', url: 'https://worldweather.wmo.int/en/json/14_en.json' } },
  ] },

  // Slovenia: ARSO station normals for the capital, lake area, coast and Soča Valley.
  705: {
    cities: [
      { name: "Ljubljana", lat: 46.0655, lng: 14.5124, area: "Central city", hub: true,
        hi: [4.1,7,12.3,17.2,21.8,25.8,27.9,27.6,21.8,16.1,9.6,4.2], lo: [-1.7,-1.2,2.4,6.3,10.6,14.4,16,15.9,11.7,7.9,3.9,-0.9], pr: [67,84,83,97,114,125,122,124,160,150,138,104],
        source: { provider: 'ARSO', period: '1991–2020', url: 'https://meteo.arso.gov.si/uploads/probase/www/climate/table/sl/by_location/statistike_1950_2020/normale-192-Ljubljana_Bezigrad.html' } },
      { name: "Lesce (Bled)", lat: 46.362, lng: 14.1718, area: "Lake Bled area",
        hi: [3.9,6,10.6,15.3,19.9,23.7,25.7,25.4,20,14.8,8.9,4.3], lo: [-4.5,-3.7,-0.2,4,8.4,12.2,13.8,13.8,9.7,5.5,1.4,-3.3], pr: [61,71,84,87,102,120,125,117,147,145,158,111],
        source: { provider: 'ARSO', period: '1991–2020', url: 'https://meteo.arso.gov.si/uploads/probase/www/climate/table/sl/by_location/statistike_1950_2020/normale-403-Lesce.html' } },
      { name: "Portorož (Piran)", lat: 45.4753, lng: 13.616, area: "Piran coast",
        hi: [9.3,10.5,14.2,18.3,22.7,27,29.4,29.5,24.7,19.6,14.5,10.4], lo: [1.3,1.3,4.2,7.7,11.9,15.6,17.4,17.4,13.8,10.2,6.5,2.4], pr: [54,62,56,64,74,78,59,71,122,110,122,87],
        source: { provider: 'ARSO', period: '1991–2020', url: 'https://meteo.arso.gov.si/uploads/probase/www/climate/table/sl/by_location/statistike_1950_2020/normale-464-Letalisce_Portoroz.html' } },
      { name: "Bovec", lat: 46.3317, lng: 13.5538, area: "Soča Valley",
        hi: [4.8,7.5,12.1,16.3,20.6,24.6,27,27,21.5,16.1,9.9,5.1], lo: [-3.7,-2.9,0.7,4.4,8.6,12.2,13.7,13.7,9.9,5.9,1.7,-2.8], pr: [156,142,178,188,184,180,180,170,257,346,384,247],
        source: { provider: 'ARSO', period: '1991–2020', url: 'https://meteo.arso.gov.si/uploads/probase/www/climate/table/sl/by_location/statistike_1950_2020/normale-58-Bovec.html' } },
    ],
  },
  // Germany: a north to south gradient, and the Alps are a climate of their own.
  276: {
    cities: [
      { name: 'Berlin', lat: 52.52, lng: 13.405, hub: true, area: 'North and east' },
      { name: 'Hamburg', lat: 53.55, lng: 9.99, area: 'North coast',
        hi: [4,5,9,14,18,21,23,23,19,14,8,5], lo: [-1,-1,1,4,8,11,13,13,10,7,3,0],
        pr: [70,51,58,42,55,72,81,78,67,67,66,72] },
      { name: 'Cologne', lat: 50.94, lng: 6.96, area: 'Rhineland',
        hi: [6,7,11,15,19,22,25,25,20,15,10,6], lo: [1,1,3,5,9,12,14,14,11,7,4,1],
        pr: [66,58,58,45,63,79,80,78,64,66,64,72] },
      { name: 'Frankfurt', lat: 50.11, lng: 8.68, area: 'Rhine-Main',
        hi: [5,6,11,16,20,23,26,26,21,15,9,5], lo: [0,0,2,5,9,12,14,14,10,7,3,1],
        pr: [46,44,49,38,58,58,64,55,51,55,55,59] },
      { name: 'Dresden', lat: 51.05, lng: 13.74, area: 'Saxony',
        hi: [3,5,9,15,20,23,25,25,20,14,8,4], lo: [-2,-2,1,4,8,11,13,13,10,6,2,-1],
        pr: [46,37,42,42,60,66,84,79,49,44,45,45] },
      { name: 'Munich', lat: 48.137, lng: 11.575, area: 'Bavaria',
        hi: [3,5,10,15,19,22,25,24,19,14,8,4], lo: [-3,-3,0,3,8,11,13,13,9,5,1,-2],
        pr: [52,46,61,56,107,121,119,117,78,67,58,59] },
      { name: 'Freiburg', lat: 47.995, lng: 7.85, area: 'Black Forest',
        hi: [5,7,12,16,20,24,26,26,21,15,9,6], lo: [0,0,3,6,10,13,15,15,11,8,4,1],
        pr: [55,48,55,58,105,90,90,80,68,70,65,68] },
      { name: 'Garmisch', lat: 47.49, lng: 11.095, area: 'Bavarian Alps',
        hi: [2,4,8,12,17,20,22,22,17,13,6,2], lo: [-6,-5,-2,1,5,8,10,10,6,2,-2,-5],
        pr: [90,75,95,95,150,200,210,200,130,90,85,95] },
    ],
    route: {
      title: 'The classic Germany loop',
      length: '12 to 14 days, by train',
      onward: 'Train onward',
      lead: 'This rail loop links Berlin, Saxony, Bavaria, the Rhine and Hamburg. Check each leg and fare before booking. The Deutschland-Ticket covers local transport, but usually not ICE, IC or EC trains.',
      stops: [
        { name: 'Berlin', lat: 52.52, lng: 13.405, tier: 3, nights: 3, p: 'Museums, the Wall, the nightlife. Most loops start here.' },
        { name: 'Leipzig', lat: 51.34, lng: 12.37, tier: 30, nights: 1, via: 'Train, 1.5 hours', p: 'Bach, the peaceful revolution and a cheap, lively bar scene.' },
        { name: 'Dresden', lat: 51.05, lng: 13.74, tier: 7, nights: 2, from: 'Berlin', via: 'Train, 2 hours', alt: { Leipzig: 'Train, 1 hour' }, p: 'Baroque old town on the Elbe, with Saxon Switzerland a day trip away.' },
        { name: 'Nuremberg', lat: 49.45, lng: 11.08, tier: 14, nights: 1, via: 'Train, 3 to 4 hours', p: 'Medieval walls, the castle and the best bratwurst in the country.' },
        { name: 'Munich', lat: 48.137, lng: 11.575, tier: 7, nights: 3, via: 'Train, 1 hour', alt: { Dresden: 'Train, 4.5 hours', Berlin: 'Train, 4 hours' }, p: 'Beer halls and the English Garden. Day trip to Neuschwanstein castle and the Alps.' },
        { name: 'Garmisch', lat: 47.49, lng: 11.095, tier: 30, nights: 2, via: 'Train, 1.5 hours', lab: 'l', p: 'The Zugspitze, alpine trails and the Partnach gorge.' },
        { name: 'Freiburg', lat: 47.995, lng: 7.85, tier: 30, nights: 2, via: 'Train, 4 hours', lab: 'l', p: 'Gateway to the Black Forest, with the sunniest weather in the country.' },
        { name: 'Heidelberg', lat: 49.40, lng: 8.69, tier: 14, nights: 1, from: 'Munich', via: 'Train, 3 hours', alt: { Freiburg: 'Train, 1.5 hours' }, p: 'A castle above the Neckar and the old university town below it.' },
        { name: 'Bacharach', lat: 50.06, lng: 7.77, tier: 30, nights: 1, via: 'Train, 1.5 hours', lab: 'l', p: 'Castles and vineyards along the Rhine gorge. Take the river boat one way.' },
        { name: 'Cologne', lat: 50.94, lng: 6.96, tier: 14, nights: 2, from: 'Heidelberg', via: 'Train, 1 to 2 hours', alt: { Bacharach: 'Train, 1.5 hours' }, p: 'The cathedral, the Rhine and the Kölsch bars. Add a Rhine castle stop on the way.' },
        { name: 'Hamburg', lat: 53.55, lng: 9.99, tier: 14, nights: 2, via: 'Train, 4 hours', p: 'The harbour, Speicherstadt and the Reeperbahn. Two hours back to Berlin to fly out.' },
      ],
      sources: [
        { t: 'Deutsche Bahn, Deutschland-Ticket validity', u: 'https://int.bahn.de/en/faq/deutschlandticket-which-trains' },
        { t: 'Hostelz, Germany 3-week backpacker itinerary', u: 'https://www.hostelz.com/solo-travel-itineraries/germany/germany-3-weeks-complete-backpacker-itinerary' },
        { t: 'kimkim, 2 weeks in Germany', u: 'https://www.kimkim.com/c/2-weeks-in-germany-unique-itineraries' },
        { t: 'Bucketlistly, 2 to 3 weeks Germany itinerary', u: 'https://www.bucketlistly.blog/posts/two-weeks-germany-itinerary' },
        { t: 'The Broke Backpacker, backpacking Germany', u: 'https://www.thebrokebackpacker.com/backpacking-germany-travel-guide/' },
      ],
    },
  },

  // Greece: the islands are drier and steadier than Athens, the north and the
  // Pindus are a different country in winter.
  300: {
    cities: [
      { name: 'Athens', lat: 37.9838, lng: 23.7275, hub: true, area: 'Attica' },
      { name: 'Thessaloniki', lat: 40.64, lng: 22.94, area: 'The north',
        hi: [9,12,15,20,25,30,32,32,28,22,16,11], lo: [2,4,7,11,15,20,22,22,18,13,8,4],
        pr: [36,34,40,40,51,38,26,22,34,47,48,53] },
      { name: 'Ioannina', lat: 39.665, lng: 20.85, area: 'Epirus and the Pindus',
        hi: [9,11,14,18,23,28,31,31,27,21,14,10], lo: [1,1,4,6,10,14,16,16,13,9,5,2],
        pr: [128,110,96,88,73,40,25,32,54,102,142,150] },
      { name: 'Corfu', lat: 39.62, lng: 19.92, area: 'Ionian islands', lab: 'l',
        hi: [14,14,16,19,24,28,31,31,28,23,18,15], lo: [6,6,8,10,14,17,20,20,17,14,10,8],
        pr: [140,120,95,75,45,20,10,25,75,130,190,175] },
      { name: 'Mykonos', lat: 37.445, lng: 25.33, area: 'Cyclades',
        hi: [14,14,16,19,23,27,28,28,26,22,18,15], lo: [9,9,10,13,16,20,22,22,20,17,13,11],
        pr: [70,45,40,20,10,3,1,1,7,40,55,75] },
      { name: 'Santorini', lat: 36.42, lng: 25.43, area: 'Cyclades',
        hi: [14,15,16,19,23,27,28,28,26,22,18,16], lo: [9,9,10,12,15,19,22,22,20,17,13,11],
        pr: [110,55,45,25,10,2,1,1,8,45,60,95] },
      { name: 'Rhodes', lat: 36.44, lng: 28.22, area: 'Dodecanese', lab: 'l',
        hi: [15,15,17,20,24,28,31,31,29,25,20,16], lo: [9,9,10,13,16,20,23,23,21,17,13,11],
        pr: [150,105,70,25,12,2,1,1,8,60,90,165] },
      { name: 'Heraklion', lat: 35.34, lng: 25.13, area: 'Crete',
        hi: [15,16,17,20,24,28,29,29,27,24,20,17], lo: [9,9,10,12,15,19,22,22,20,17,13,11],
        pr: [85,70,50,25,12,3,1,1,15,55,60,85] },
    ],
    route: {
      title: 'Athens, Meteora and down the Cyclades to Crete',
      length: '14 days, by train and ferry',
      onward: 'Ferry onward',
      lead: 'A few days in Athens, a train north to the monasteries at Meteora, then ferries south through the Cyclades to Santorini and on to Crete. Late May, June and September are the sweet spot: ferries running, sea warm, crowds thin.',
      stops: [
        { name: 'Athens', lat: 37.9838, lng: 23.7275, tier: 3, nights: 3, p: 'The Acropolis, Plaka and Psyrri. Base for the train north and the ferries south.' },
        { name: 'Nafplio', lat: 37.57, lng: 22.80, tier: 30, nights: 2, via: 'Bus, 2 hours', lab: 'l', p: 'A Venetian harbour town, with Epidaurus and Mycenae close by.' },
        { name: 'Meteora', lat: 39.71, lng: 21.63, tier: 14, nights: 1, from: 'Athens', via: 'Train to Kalabaka, 4 to 5 hours', alt: { Nafplio: 'Bus via Athens, 6 hours' }, p: 'Monasteries on rock pillars. One full day covers the main ones; cover shoulders and knees.' },
        { name: 'Athens', lat: 37.9838, lng: 23.7275, tier: 14, pass: true, via: 'Train back, then the ferry from Piraeus' },
        { name: 'Paros', lat: 37.085, lng: 25.15, tier: 14, nights: 2, lab: 'l', via: 'Ferry from Piraeus, 3 to 4 hours', p: 'Naoussa harbour, Parikia and the beaches in between. A sociable hub island.' },
        { name: 'Naxos', lat: 37.10, lng: 25.38, tier: 7, nights: 3, via: 'Ferry, 30 to 60 minutes', alt: { Athens: 'Ferry from Piraeus, 4 to 6 hours' }, p: 'The biggest Cycladic island: long beaches, hill villages, and the best value of the group.' },
        { name: 'Milos', lat: 36.72, lng: 24.42, tier: 30, nights: 2, via: 'Ferry, 2 to 3 hours', lab: 'l', p: 'Volcanic coves and the moonscape at Sarakiniko. Rent a scooter.' },
        { name: 'Santorini', lat: 36.42, lng: 25.43, tier: 7, nights: 2, from: 'Naxos', via: 'Ferry, 1.5 to 2 hours', alt: { Milos: 'Ferry, 2 hours' }, p: 'The caldera, Oia at sunset and the Fira to Oia walk. Two nights is plenty.' },
        { name: 'Heraklion, Crete', lat: 35.34, lng: 25.13, tier: 14, nights: 3, via: 'Ferry, 2 to 3 hours', p: 'Knossos, the old harbour, then Chania or the Samaria gorge. Fly home from Heraklion.' },
        { name: 'Chania', lat: 35.51, lng: 24.02, tier: 30, nights: 3, via: 'Bus, 2.5 hours', lab: 'l', p: 'The prettiest harbour in Crete, and the base for the Samaria gorge and Balos.' },
      ],
      sources: [
        { t: 'Santorini Dave, Greece itinerary and island hopping', u: 'https://santorinidave.com/greece-itinerary' },
        { t: 'Tourlane, Greece itinerary 2 weeks', u: 'https://www.tourlane.com/europe/greece/greece-itinerary-2-weeks/' },
        { t: 'Bucketlistly, 2 weeks backpacking Greece', u: 'https://www.bucketlistly.blog/posts/greece-backpacking-itinerary' },
        { t: 'Hostelz, Greek islands backpacking route', u: 'https://www.hostelz.com/solo-travel-itineraries/greece/greek-islands-solo-travel-backpacking-route' },
      ],
    },
  },

  // Japan: Hokkaido to Okinawa is a subarctic to subtropical spread, and the
  // Sea of Japan coast gets buried in winter snow while Tokyo stays dry.
  // The page map is clipped to the four main islands; Naha sits off the frame.
  392: {
    clip: { minLat: 30 },
    cities: [
      { name: 'Tokyo', lat: 35.68, lng: 139.69, hub: true, area: 'Kanto' },
      { name: 'Sapporo', lat: 43.06, lng: 141.35, area: 'Hokkaido',
        hi: [-1,0,4,12,17,21,25,26,22,16,8,2], lo: [-6,-6,-3,2,7,12,16,17,13,6,0,-4],
        pr: [108,92,78,55,56,60,91,127,142,110,114,115] },
      { name: 'Sendai', lat: 38.27, lng: 140.87, area: 'Tohoku',
        hi: [5,6,10,15,20,23,26,28,24,19,14,8], lo: [-1,-1,2,6,12,16,20,22,18,11,5,1],
        pr: [42,34,74,90,110,143,179,167,188,122,65,41], storm: { type: 'Typhoon', mo: [7,8] } },
      { name: 'Kanazawa', lat: 36.56, lng: 136.66, area: 'Sea of Japan coast', lab: 'l',
        hi: [7,8,12,18,23,26,30,32,27,22,16,10], lo: [1,1,3,8,13,18,22,23,19,13,8,3],
        pr: [256,163,157,144,138,170,233,179,232,177,251,301] },
      { name: 'Takayama', lat: 36.14, lng: 137.25, area: 'Japanese Alps', off: [26, -30],
        hi: [3,4,9,17,22,25,29,30,25,19,13,6], lo: [-5,-5,-2,3,8,13,18,19,14,7,1,-3],
        pr: [100,100,155,145,160,215,260,205,235,145,105,105] },
      { name: 'Kyoto', lat: 35.01, lng: 135.77, area: 'Kansai', off: [-30, -24], lab: 'l',
        hi: [9,10,14,20,25,28,32,34,29,23,17,11], lo: [1,2,4,9,14,19,23,24,20,14,8,3],
        pr: [53,66,124,127,151,201,236,144,181,121,72,54], storm: { type: 'Typhoon', mo: [8,9] } },
      { name: 'Osaka', lat: 34.69, lng: 135.50, area: 'Kansai', off: [-8, 30], lab: 'l',
        hi: [10,10,14,20,25,28,32,34,30,24,18,12], lo: [3,3,6,11,16,20,25,26,22,16,10,5],
        pr: [47,61,104,104,146,185,174,113,153,137,70,55], storm: { type: 'Typhoon', mo: [8,9] } },
      { name: 'Hiroshima', lat: 34.39, lng: 132.46, area: 'Chugoku', lab: 'l',
        hi: [10,11,14,20,25,27,31,33,29,23,17,12], lo: [2,2,5,10,15,19,24,25,21,14,8,4],
        pr: [46,64,118,141,170,227,280,131,163,109,69,54], storm: { type: 'Typhoon', mo: [8,9] } },
      { name: 'Fukuoka', lat: 33.59, lng: 130.40, area: 'Kyushu', lab: 'l',
        hi: [10,11,15,20,25,27,31,33,29,24,18,12], lo: [4,4,7,11,16,20,24,25,21,16,10,6],
        pr: [74,70,104,118,133,250,300,210,175,94,91,68], storm: { type: 'Typhoon', mo: [7,8,9] } },
      { name: 'Naha', lat: 26.21, lng: 127.68, area: 'Okinawa',
        hi: [20,20,22,25,27,30,32,32,31,28,25,21], lo: [15,15,17,19,22,25,27,26,25,23,20,16],
        pr: [102,115,143,161,245,284,188,240,275,179,119,110], storm: { type: 'Typhoon', mo: [6,7,8,9] } },
    ],
    route: {
      title: 'The Golden Route, Tokyo to Hiroshima',
      length: '14 days, by shinkansen',
      onward: 'Shinkansen onward',
      lead: 'Start in Tokyo, then visit Hakone, Kyoto, Nara, Osaka and Hiroshima. Check each train leg and compare ticket options for your dates.',
      stops: [
        { name: 'Tokyo', lat: 35.68, lng: 139.69, tier: 3, nights: 4, p: 'Shibuya, Shinjuku, Asakusa and Akihabara. Day trip to Kamakura or Nikko if you have a spare day.' },
        { name: 'Hakone', lat: 35.23, lng: 139.10, tier: 14, nights: 1, via: 'Train, 1.5 hours', off: [16, 34], p: 'Hot springs, the ropeway and Mount Fuji across Lake Ashi on a clear day.' },
        { name: 'Takayama', lat: 36.14, lng: 137.25, tier: 30, nights: 2, via: 'Train via Nagoya, 4 hours', off: [26, -30], p: 'Old merchant streets, morning markets and the thatched villages of Shirakawa-go.' },
        { name: 'Kanazawa', lat: 36.56, lng: 136.66, tier: 30, nights: 2, via: 'Bus, 2.5 hours', lab: 'l', p: 'Kenroku-en garden, the geisha district and the best seafood market outside Tokyo.' },
        { name: 'Kyoto', lat: 35.01, lng: 135.77, tier: 7, nights: 3, from: 'Hakone', via: 'Shinkansen from Odawara, 2 hours', alt: { Tokyo: 'Shinkansen, 2 hours 15', Kanazawa: 'Limited express, 2 hours' }, off: [-16, -34], lab: 'l', p: 'Fushimi Inari at dawn, Arashiyama, Gion and more temples than you can fit in.' },
        { name: 'Nara', lat: 34.685, lng: 135.83, tier: 14, nights: 1, via: 'Train, 45 minutes', off: [38, 30], p: 'The great Buddha at Todai-ji and the deer park. Many do it as a day trip from Kyoto.' },
        { name: 'Osaka', lat: 34.69, lng: 135.50, tier: 7, nights: 2, via: 'Train, 45 minutes', alt: { Kyoto: 'Train, 30 minutes' }, off: [-18, 34], lab: 'l', p: 'Dotonbori street food, the castle and the nightlife. Day trip to Himeji castle.' },
        { name: 'Hiroshima', lat: 34.39, lng: 132.46, tier: 14, nights: 2, via: 'Shinkansen, 1.5 hours', lab: 'l', p: 'The Peace Memorial and Miyajima island with its floating torii. Fly out of Osaka or shinkansen back to Tokyo in under 4.5 hours.' },
        { name: 'Fukuoka', lat: 33.59, lng: 130.40, tier: 30, nights: 2, via: 'Shinkansen, 1 hour', lab: 'l', p: 'Yatai food stalls, tonkotsu ramen and a day trip to Dazaifu.' },
        { name: 'Naha, Okinawa', lat: 26.21, lng: 127.68, tier: 30, nights: 4, via: 'Fly, 1.5 hours', p: 'Beaches, Ryukyu castles and the ferry out to the Kerama islands. Fly home from Naha.' },
      ],
      sources: [
        { t: 'Japan National Tourism Organization, Golden Route', u: 'https://www.japan.travel/en/gc/itineraries/long-plan/' },
        { t: 'Bucketlistly, 2 weeks backpacking Japan', u: 'https://www.bucketlistly.blog/posts/japan-backpacking-itinerary' },
        { t: 'Never Ending Footsteps, two weeks in Japan', u: 'https://www.neverendingfootsteps.com/two-week-itinerary-japan/' },
        { t: 'Where Are Those Morgans, 14-day Japan itinerary', u: 'https://wherearethosemorgans.com/japan-itinerary-2-weeks/' },
      ],
    },
  },

  // The Philippines: the west (Manila, Palawan, Iloilo) has a sharp dry season
  // from December to April; the east coast (Legazpi, Tacloban, Siargao) gets
  // its heaviest rain in the northern winter instead. Davao sits below the
  // typhoon belt. Normals from PAGASA, rounded.
  608: {
    cities: [
      { name: 'Manila', lat: 14.60, lng: 120.98, hub: true, area: 'Luzon, west coast', lab: 'l' },
      { name: 'Baguio', lat: 16.41, lng: 120.60, area: 'Cordillera, 1,500 m', lab: 'l',
        hi: [23,24,25,26,25,24,23,23,23,24,24,23], lo: [13,13,14,15,16,17,17,17,17,16,15,14],
        pr: [20,20,50,100,330,420,850,1100,650,350,110,40], storm: { type: 'Typhoon', mo: [6,7,8,9,10] } },
      { name: 'Legazpi', lat: 13.14, lng: 123.74, area: 'Bicol, east coast',
        hi: [28,29,30,32,33,32,31,31,31,30,29,28], lo: [23,23,23,24,25,25,25,25,25,24,24,24],
        pr: [330,250,200,130,150,200,240,210,270,330,420,470], storm: { type: 'Typhoon', mo: [8,9,10,11] } },
      { name: 'Puerto Princesa', lat: 9.74, lng: 118.74, area: 'Palawan', lab: 'l',
        hi: [30,31,32,33,33,32,31,31,31,31,31,30], lo: [23,23,23,24,25,25,24,24,24,24,24,23],
        pr: [40,25,35,45,140,200,210,210,220,220,170,90], storm: { type: 'Typhoon', mo: [9,10] } },
      { name: 'Iloilo', lat: 10.72, lng: 122.56, area: 'Panay, Visayas', lab: 'l',
        hi: [31,31,32,33,33,32,31,31,31,31,31,31], lo: [23,23,24,25,25,25,25,25,25,24,24,24],
        pr: [50,35,35,55,150,300,330,330,290,280,180,110], storm: { type: 'Typhoon', mo: [8,9,10] } },
      { name: 'Cebu', lat: 10.32, lng: 123.90, area: 'Central Visayas',
        hi: [30,30,31,32,33,32,32,32,32,31,31,30], lo: [24,24,24,25,26,25,25,25,25,25,25,24],
        pr: [95,65,55,50,110,180,200,160,180,200,160,130], storm: { type: 'Typhoon', mo: [10,11] } },
      { name: 'Tacloban', lat: 11.24, lng: 125.00, area: 'Leyte, east coast',
        hi: [29,29,30,31,32,32,31,32,31,31,30,29], lo: [23,23,24,24,25,25,25,25,25,24,24,24],
        pr: [330,250,190,140,150,190,180,160,200,260,300,340], storm: { type: 'Typhoon', mo: [9,10,11] } },
      { name: 'Siargao', lat: 9.78, lng: 126.16, area: 'Surf coast', lab: 'l',
        hi: [28,28,29,30,31,31,31,31,31,30,29,29], lo: [23,23,23,24,25,25,25,25,25,24,24,24],
        pr: [560,400,300,200,150,150,170,150,180,280,400,600], storm: { type: 'Typhoon', mo: [10,11,0] } },
      { name: 'Davao', lat: 7.07, lng: 125.61, area: 'Mindanao',
        hi: [31,32,32,33,33,32,31,32,32,32,32,31], lo: [23,23,23,24,24,24,24,24,24,24,24,23],
        pr: [100,90,80,110,180,200,170,150,150,170,120,90] },
    ],
    route: {
      title: 'Manila, Palawan and the Visayas',
      length: '14 days, by plane and ferry',
      onward: 'Fly or ferry onward',
      lead: 'A night in Manila, a flight to Palawan for El Nido and Coron, then Cebu for Moalboal, a ferry to Bohol and a flight to Siargao to surf. Go in the dry season, December to April. Siargao surfs best from September to November.',
      stops: [
        { name: 'Manila', lat: 14.60, lng: 120.98, tier: 3, nights: 1, lab: 'l', p: 'Intramuros, then a bed near the airport for the early flight out.' },
        { name: 'Banaue', lat: 16.92, lng: 121.06, tier: 30, nights: 2, via: 'Night bus, 9 hours', p: 'The rice terraces at Batad and Bangaan, walked in a day with a guide.' },
        { name: 'Manila', lat: 14.60, lng: 120.98, tier: 30, pass: true, via: 'Bus back, then fly to Palawan' },
        { name: 'El Nido', lat: 11.18, lng: 119.39, tier: 3, nights: 3, from: 'Manila', via: 'Fly to Puerto Princesa and a van, 6 hours', lab: 'l', p: 'Island hopping tours A to D through lagoons and limestone cliffs. The Taraw Cliff canopy walk above town. Nacpan beach for a day off.' },
        { name: 'Coron', lat: 12.00, lng: 120.20, tier: 7, nights: 3, via: 'Ferry, 3.5 to 4 hours', p: 'Kayangan lake, the Japanese wrecks for divers, and hot springs at dusk.' },
        { name: 'Boracay', lat: 11.97, lng: 121.93, tier: 30, nights: 2, via: 'Fly via Manila, or ferry to Caticlan', p: 'White Beach, sunset paraws and the party. Skip it if that is not your thing.' },
        { name: 'Moalboal', lat: 9.94, lng: 123.40, tier: 7, nights: 2, via: 'Fly to Cebu, then bus, 3 hours', alt: { Boracay: 'Fly to Cebu, then bus, 3 hours' }, lab: 'l', off: [-30, -12], p: 'The sardine run right off the beach, and Kawasan falls canyoneering.' },
        { name: 'Bohol', lat: 9.58, lng: 123.75, tier: 14, nights: 2, via: 'Ferry from Cebu City, 2 hours', off: [26, 22], p: 'Chocolate Hills, tarsiers and the Loboc river, from a base on Panglao.' },
        { name: 'Siquijor', lat: 9.20, lng: 123.55, tier: 30, nights: 2, via: 'Ferry, 1.5 hours', lab: 'l', off: [-14, 34], p: 'Waterfalls, cliff jumps and empty roads. The quietest island on the route.' },
        { name: 'Siargao', lat: 9.85, lng: 126.05, tier: 14, nights: 3, via: 'Fly from Cebu, 1 hour', p: 'Cloud 9 surf, island hopping to Naked and Daku, and Sugba lagoon. Fly home via Cebu or Manila.' },
      ],
      sources: [
        { t: 'Vicky Flip Flop Travels, 2 weeks in the Philippines', u: 'https://vickyflipfloptravels.com/2-weeks-in-philippines/' },
        { t: 'Life of Brit, 2 weeks in the Philippines', u: 'https://lifeofbrit.com/2-weeks-in-the-philippines-itinerary/' },
        { t: 'Backpacking Is Life, 2-week Philippines itinerary', u: 'https://backpackingislife.com/2-week-philippines-itinerary/' },
        { t: 'Guide to the Philippines, best 2-week itineraries', u: 'https://guidetothephilippines.ph/articles/what-to-experience/best-2-week-philippines-itinerary-guide' },
      ],
    },
  },
};

if (typeof module !== 'undefined' && module.exports) module.exports = { PLACES };
