const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public-dist'),origin='https://gowhereandwhen.com';
const read=file=>fs.readFileSync(file,'utf8'),attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
const urls=[...read(path.join(root,'sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const expectedUrls=require('../content.js').CONTENT.length+17;
assert.equal(urls.length,expectedUrls);assert.equal(new Set(urls).size,expectedUrls);
const titles=new Set(),linked=new Set();
for(const url of urls){const file=path.join(root,new URL(url).pathname,'index.html'),html=read(file);const tags=[...html.matchAll(/<(?:meta|link|a|script|img|iframe)\b[^>]*>/g)].map(m=>({type:m[0].match(/^<(\w+)/)[1],...attrs(m[0])}));
 const canonical=tags.filter(t=>t.rel==='canonical').map(t=>t.href);assert.deepEqual(canonical,[url],url+' canonical');assert(!tags.some(t=>t.name==='robots'&&t.content.includes('noindex')),url+' indexing');
 const title=html.match(/<title>(.*?)<\/title>/)[1];assert(!titles.has(title),url+' unique title');titles.add(title);assert(html.includes('<h1'),url+' heading');assert(tags.some(t=>t.name==='description'&&t.content.length>40),url+' description');
 assert(!html.includes('fonts.googleapis.com'),url+' external font dependency');assert(!html.includes('delaunator.min.js'),url+' unused triangulator');
 for(const t of tags){const target=t.type==='a'?t.href:['script','img','iframe'].includes(t.type)?t.src:null;if(!target)continue;const dest=new URL(target.replaceAll('&amp;','&'),url);if(dest.origin!==origin)continue;const p=path.join(root,decodeURIComponent(dest.pathname),dest.pathname.endsWith('/')?'index.html':'');assert(fs.existsSync(p),url+' missing '+target);if(t.type==='a'){linked.add(origin+dest.pathname);if(dest.hash&&p.endsWith('.html'))assert(read(p).includes('id="'+decodeURIComponent(dest.hash.slice(1))+'"'),url+' fragment '+target);}}
 for(const json of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(json[1]);
}
for(const url of urls)assert(linked.has(url),url+' orphaned');
for(const dir of ['storybook','play','cartoon','bureau','prototypes','archive-v1','versions']){function walk(p){for(const d of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,d.name);if(d.isDirectory())walk(f);else if(d.name.endsWith('.html'))assert(read(f).includes('noindex,follow'),f+' draft indexable');}}walk(path.join(root,dir));}
assert(read(path.join(root,'404.html')).includes('noindex'));
const sourceData=JSON.parse(read(path.resolve(__dirname,'../storybook/data.json'))),publicData=JSON.parse(read(path.join(root,'storybook/data.json')));
const belgiumSource=require('../climate/belgium-kmi.json'),belgiumData=sourceData.find(r=>r.iso===56);
assert.equal(belgiumData.slug,'belgium');
assert.equal(belgiumData.cities.length,3);
for(const key of ['hi','lo','pr'])assert.deepEqual(belgiumData[key],belgiumSource[0][key],`Belgium Brussels ${key} matches KMI`);
for(let i=0;i<belgiumSource.length;i++){
 const city=belgiumData.cities[i],place=belgiumSource[i];
 assert.equal(city.source.url,place.source.url);
 for(const key of ['hi','lo','pr'])assert.deepEqual(city[key],place[key],`Belgium ${place.name} ${key} matches KMI`);
}
const belgium=read(path.join(root,'country/belgium/index.html'));
const belgiumSection=belgium.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(belgiumSection&&((belgiumSection.match(/<tr>/g)||[]).length===13),'Belgium comparison has twelve months');
assert(belgium.includes('id="cities"')&&belgium.includes('Belgium map with cities rated for the chosen month'));
for(const place of belgiumSource)assert(belgiumSection.includes(place.name)&&belgiumSection.includes(place.source.url));
assert(!/[✦✿☀🌷]/u.test(belgium),'Belgium has no pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/belgium/</loc><lastmod>2026-12-15</lastmod>'));
const cyprusSource=require('../climate/cyprus-wmo.json'),cyprusData=sourceData.find(r=>r.iso===196);
assert.equal(cyprusData.slug,'cyprus');
assert.equal(cyprusData.cities.length,3);
for(const key of ['hi','lo','pr'])assert.deepEqual(cyprusData[key],cyprusSource[0][key],`Cyprus Athalassa ${key} matches WMO`);
for(let i=0;i<3;i++){
 const city=cyprusData.cities[i],station=cyprusSource[i];
 assert.equal(city.source.url,station.source.url);
 for(const key of ['hi','lo','pr'])assert.deepEqual(city[key],station[key],`Cyprus ${station.name} ${key} matches WMO`);
}
const cyprus=read(path.join(root,'country/cyprus/index.html'));
const cyprusSection=cyprus.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(cyprusSection&&((cyprusSection.match(/<tr>/g)||[]).length===13),'Cyprus comparison has twelve months');
assert(cyprus.includes('id="cities"')&&cyprus.includes('Cyprus map with cities rated for the chosen month'));
assert(cyprusSection.includes('score above uses Nicosia only')&&cyprusSection.includes('Troodos snow'));
for(const station of cyprusSource)assert(cyprusSection.includes(station.name)&&cyprusSection.includes(station.source.url));
assert(!/[✦✿☀🌷]/u.test(cyprus),'Cyprus has no pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/cyprus/</loc><lastmod>2026-12-13</lastmod>'));
const bosniaSource=require('../climate/bosnia-wmo.json'),bosniaData=sourceData.find(r=>r.iso===70);
assert.equal(bosniaData.slug,'bosnia-and-herzegovina');
assert.equal(bosniaData.cities.length,2);
for(const key of ['hi','lo','pr'])assert.deepEqual(bosniaData[key],bosniaSource[0][key],`Bosnia Sarajevo ${key} matches WMO`);
for(let i=0;i<2;i++){
 const city=bosniaData.cities[i],station=bosniaSource[i];
 assert.equal(city.source.url,station.source.url);
 for(const key of ['hi','lo','pr'])assert.deepEqual(city[key],station[key],`Bosnia ${station.name} ${key} matches WMO`);
}
const bosnia=read(path.join(root,'country/bosnia-and-herzegovina/index.html'));
const bosniaSection=bosnia.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(bosniaSection&&((bosniaSection.match(/<tr>/g)||[]).length===13),'Bosnia comparison has twelve months');
assert(bosnia.includes('id="cities"')&&bosnia.includes('Bosnia and Herzegovina map with cities rated for the chosen month'));
assert(bosniaSection.includes('score above uses Sarajevo only')&&bosniaSection.includes('mountain snow'));
for(const station of bosniaSource)assert(bosniaSection.includes(station.name)&&bosniaSection.includes(station.source.url));
assert(!/[✦✿☀🌷]/u.test(bosnia),'Bosnia has no pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/bosnia-and-herzegovina/</loc><lastmod>2026-12-09</lastmod>'));
const sloveniaSource=require('../climate/slovenia-arso.json'),sloveniaData=sourceData.find(r=>r.iso===705);
assert.equal(sloveniaData.slug,'slovenia','Slovenia guide must be linked from the shared map');
assert.equal(sloveniaData.cities.length,4,'Slovenia has four sourced city-map places');
for(const key of ['hi','lo','pr'])assert.deepEqual(sloveniaData[key],sloveniaSource[0][key],`Slovenia Ljubljana ${key} matches ARSO`);
for(let i=0;i<4;i++){
 const city=sloveniaData.cities[i],station=sloveniaSource[i];
 assert.equal(city.source.url,station.source.url,'Slovenia city station link');
 for(const key of ['hi','lo','pr'])assert.deepEqual(city[key],station[key],`Slovenia ${station.station} ${key} matches ARSO`);
}
const slovenia=read(path.join(root,'country/slovenia/index.html'));
const sloveniaSection=slovenia.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(sloveniaSection&&((sloveniaSection.match(/<tr>/g)||[]).length===13),'Slovenia four-place table has twelve months');
assert(slovenia.includes('id="cities"')&&slovenia.includes('Slovenia map with cities rated for the chosen month'),'Slovenia uses the shared city map');
assert(sloveniaSection.includes('score above uses Ljubljana only')&&sloveniaSection.includes('high mountain weather'),'Slovenia score and station limits');
for(const station of sloveniaSource)assert(sloveniaSection.includes(station.name)&&sloveniaSection.includes(station.source.url),'Slovenia station visible: '+station.station);
assert(!slovenia.includes('The quietest, cheapest stretch of the year.')&&!/[✦✿☀🌷]/u.test(slovenia),'Slovenia has no unsupported price claim or pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/slovenia/</loc><lastmod>2026-11-29</lastmod>'),'Slovenia sitemap lastmod');
const polandSource=require('../climate/poland-imgw.json'),polandData=sourceData.find(r=>r.iso===616);
assert.equal(polandData.slug,'poland','Poland guide remains linked from the shared map');
for(const key of ['hi','lo','pr'])assert.deepEqual(polandData[key],polandSource[0][key],`Poland Warsaw ${key} matches official source`);
const poland=read(path.join(root,'country/poland/index.html'));
const polandSection=poland.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(polandSection&&((polandSection.match(/<tr>/g)||[]).length===13),'Poland has a twelve-month four-place comparison');
assert(polandSection.includes('score above uses Warsaw only')&&polandSection.includes('miss the lake districts'),'Poland score and station limits');
for(const city of polandSource){
 assert(polandSection.includes(city.name)&&polandSection.includes(city.source.parameterUrls.hi),'Poland station and source visible: '+city.name);
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
}
assert(!poland.includes('better rates than the summer peak')&&!/[✦✿☀🌷]/u.test(poland),'Poland unsupported price claim and pictographs removed');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/poland/</loc><lastmod>2026-11-29</lastmod>'),'Poland sitemap lastmod');
const morocco=read(path.join(root,'country/morocco/index.html'));
const moroccoSection=morocco.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
const moroccoSource=require('../climate/morocco-wmo.json');
assert(moroccoSection&&((moroccoSection.match(/<tr>/g)||[]).length===13),'Morocco has a twelve-month place comparison');
assert(moroccoSection.includes('older Marrakech inputs')&&moroccoSection.includes('miss mountain slopes, dunes'),'Morocco score and coverage limits');
assert(!morocco.includes('across the cities, the desert and the mountains')&&!/[✦✿☀🌷]/u.test(morocco),'Morocco broad claim and pictographs removed');
assert.deepEqual(publicData.find(r=>r.iso===504).markers,[],'Morocco runtime month markers removed');
for(const city of moroccoSource){
 assert(moroccoSection.includes(city.name)&&moroccoSection.includes(city.source.url),city.name+' station source visible');
 assert.equal(city.source.period,'1991-2020');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
}
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/morocco/</loc><lastmod>2026-11-25</lastmod>'),'Morocco sitemap lastmod');
const india=read(path.join(root,'country/india/index.html'));
const indiaSection=india.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
const indiaSource=require('../climate/india-imd.json');
assert(indiaSection&&((indiaSection.match(/<tr>/g)||[]).length===13),'India has a twelve-month place comparison');
assert(indiaSection.includes('The score above uses older Delhi inputs.')&&indiaSection.includes('miss the Himalaya, east India'),'India score and coverage limits');
assert(indiaSection.includes('Swipe the table sideways')&&!india.includes('Best time to visit India for'),'India mobile table hint and concise sections');
assert(!india.includes('most comfortable weather across most of the north and centre')&&!/[✦✿☀🌷]/u.test(india),'India broad season claim and pictographs removed');
assert.deepEqual(publicData.find(r=>r.iso===356).markers,[],'India month controls have no stale event markers');
for(const city of indiaSource){
 assert(indiaSection.includes(city.name)&&indiaSection.includes(city.source.url),city.name+' station source visible');
 assert.equal(city.source.period,'1991-2020');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
}
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/india/</loc><lastmod>2026-11-24</lastmod>'),'India sitemap lastmod');
const maltaData=sourceData.find(r=>r.iso===470),maltaSource=require('../climate/malta-nso.json');
assert.equal(maltaData.slug,'malta','Malta guide must be linked from shared map data');
for(const key of ['hi','lo','pr'])assert.deepEqual(maltaData[key],maltaSource[key],`Malta ${key} matches official source`);
const malta=read(path.join(root,'country/malta/index.html'));
assert(malta.includes('Luqa weather by month')&&malta.includes('Sources and weather limits')&&malta.includes(maltaSource.url),'Malta source and station scope');
assert(!malta.includes('The quietest, cheapest stretch of the year.')&&!/[✦✿☀🌷]/u.test(malta),'Malta unsupported price claim and pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/malta/</loc><lastmod>2026-11-20</lastmod>'),'Malta sitemap lastmod');
const qatarData=sourceData.find(r=>r.iso===634),qatarSource=require('../climate/qatar-qcaa.json');
assert.equal(qatarData.slug,'qatar','Qatar guide must be linked from shared map data');
for(const key of ['hi','lo','pr'])assert.deepEqual(qatarData[key],qatarSource[key],`Qatar ${key} matches official source`);
const qatar=read(path.join(root,'country/qatar/index.html'));
assert(qatar.includes('Doha weather by month')&&qatar.includes('Sources and weather limits')&&qatar.includes(qatarSource.url),'Qatar source and station scope');
assert(!qatar.includes('<h2>Best time to visit Qatar for</h2>'),'Qatar duplicate activity section removed');
assert(!qatar.includes('The quietest, cheapest stretch of the year.')&&!/[✦✿☀🌷]/u.test(qatar),'Qatar unsupported price claim and pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/qatar/</loc><lastmod>2026-11-28</lastmod>'),'Qatar sitemap lastmod');
const bahamasData=sourceData.find(r=>r.iso===44),bahamasSource=require('../climate/bahamas-met.json');
assert.equal(bahamasData.slug,'bahamas','Bahamas guide linked from map');
for(const key of ['hi','lo','pr']){
 assert.equal(bahamasSource[key].length,12,'Bahamas has twelve '+key+' values');
 assert.deepEqual(bahamasData[key],bahamasSource[key],`Bahamas ${key} matches station source`);
 const original=bahamasSource['original'+key[0].toUpperCase()+key.slice(1)];
 assert.deepEqual(bahamasSource[key],original.map(v=>Number((key==='pr'?v*25.4:(v-32)*5/9).toFixed(1))),`Bahamas ${key} unit conversion`);
}
assert.deepEqual(bahamasData.storm.mo,[5,6,7,8,9,10],'Bahamas Atlantic hurricane season covers June through November');
const bahamas=read(path.join(root,'country/bahamas/index.html'));
assert(bahamas.includes('Nassau weather by month')&&bahamas.includes('Sources and weather limits')&&bahamas.includes(bahamasSource.url),'Bahamas source and station scope');
assert(bahamas.includes('Other islands and sea conditions can differ.')&&bahamas.includes('June 1 to November 30'),'Bahamas weather and storm limits');
assert(!bahamas.includes('The quietest, cheapest stretch of the year.')&&!/[✦✿☀🌷]/u.test(bahamas),'Bahamas unsupported price claim and pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/bahamas/</loc><lastmod>2026-12-03</lastmod>'),'Bahamas sitemap lastmod');
assert.deepEqual(publicData.map(({lead,...record})=>record),sourceData.map(({lead,...record})=>[36,704].includes(record.iso)?{...record,markers:[]}:record),'Weather data, scores, cities and map destinations preserved');
const philippines=read(path.join(root,'country/philippines/index.html'));assert(philippines.includes('id="island-life"'));assert(philippines.includes('island-life.js'));assert(philippines.includes('data-booking-type="accommodation"'));
const vietnam=read(path.join(root,'country/vietnam/index.html'));
const vietnamSection=vietnam.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(vietnamSection&&((vietnamSection.match(/<tr>/g)||[]).length===13),'Vietnam three-city twelve-month comparison');
assert(vietnamSection.includes('The score above uses Hanoi.')&&vietnamSection.includes('miss mountains, islands and sea conditions'),'Vietnam score and coverage limits');
assert(!vietnam.includes('For the whole country at once')&&!/[✦✿☀🌷]/u.test(vietnam),'Vietnam old lead and pictographs removed');
for(const city of require('../climate/vietnam-wmo.json'))assert(vietnamSection.includes(city.name)&&vietnamSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' station source visible');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/vietnam/</loc><lastmod>2026-11-08</lastmod>'),'Vietnam sitemap lastmod');
assert(read(path.join(root,'country/austria/index.html')).includes('Austria weather by place'));
assert((read(path.join(root,'country/austria/index.html')).match(/<tr><th scope=\"row\">(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)<\/th>/g)||[]).length>=12);
const germany=read(path.join(root,'country/germany/index.html'));
assert(germany.includes('usually not ICE, IC or EC trains')&&germany.includes('https://int.bahn.de/en/faq/deutschlandticket-which-trains')&&!germany.includes('Deutschland-Ticket or rail pass covers most of it'),'Germany ticket scope and source');
assert(germany.includes('September 18 to October 3, 2027')&&germany.includes('Germany sources and limits'),'Germany dated event and source disclosure');
assert(germany.includes('Cooler in Berlin')&&!germany.includes('<div class="stub__band k-good">Shoulder</div>'),'Germany weather windows must not imply demand season');
const usa=read(path.join(root,'country/usa/index.html'));
const usaSection=usa.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(usaSection,'USA regional table missing');
assert(usa.includes('Choose your region first.')&&!usa.includes('May and September are the best all-round months'),'USA regional lead');
assert(usaSection.includes('1991–2020')&&usaSection.includes('These city stations leave out Alaska'),'USA period and coverage limit');
assert.equal((usaSection.match(/<tr>/g)||[]).length,13,'USA table has header and twelve months');
const usaCities=sourceData.find(r=>r.iso===840).cities.filter(c=>['New York City','Chicago','Miami','Denver','Seattle','San Francisco','Los Angeles','Honolulu'].includes(c.name));
assert.equal(usaCities.length,8);
for(const city of usaCities){assert.equal(city.source.period,'1991–2020');assert(city.source.url.startsWith('https://www.ncei.noaa.gov/'));assert(usaSection.includes(city.source.url));for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12);}
const turkey=read(path.join(root,'country/turkey/index.html'));
const turkeySection=turkey.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(turkeySection,'Turkey regional table missing');
assert.equal((turkeySection.match(/<tr>/g)||[]).length,13,'Turkey table has header and twelve months');
for(const city of require('../climate/turkey-mgm.json')){
 assert(turkeySection.includes(city.name)&&turkeySection.includes(city.source.replaceAll('&','&amp;')),city.name+' source visible');
 assert.equal(city.period,'1991-2020 seasonal normals');
 assert.equal(city.provider,'Turkish State Meteorological Service (MGM)');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
}
assert(turkey.includes('Balloon flights can still be cancelled by weather.')&&!turkey.includes('calmest, clearest mornings'),'Turkey balloon claim');
assert(!/[✿☀🌷]/u.test(turkey),'Turkey pictograph markers');
const italy=read(path.join(root,'country/italy/index.html'));
const italySection=italy.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(italySection,'Italy regional table missing');
assert.equal((italySection.match(/<tr>/g)||[]).length,13,'Italy table has header and twelve months');
assert(italy.includes('The score above uses Rome.')&&italy.includes('These city estimates cannot describe the Alps'),'Italy score and coverage limits');
assert(!italy.includes('The quietest, cheapest stretch of the year.')&&!/[✿☀🌷]/u.test(italy),'Italy copy and pictographs');
for(const city of require('../climate/italy.json')){
 assert(italySection.includes(city.name)&&italySection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
 assert.equal(city.source.period,'2001-2020');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
}
const mexico=read(path.join(root,'country/mexico/index.html'));
const saudi=read(path.join(root,'country/saudi-arabia/index.html'));
const greece=read(path.join(root,'country/greece/index.html'));
const switzerland=read(path.join(root,'country/switzerland/index.html'));
const southKorea=read(path.join(root,'country/south-korea/index.html'));
const uae=read(path.join(root,'country/uae/index.html'));
const singapore=read(path.join(root,'country/singapore/index.html'));
const ireland=read(path.join(root,'country/ireland/index.html'));
const irelandSection=ireland.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(irelandSection && (irelandSection.match(/<tr><th scope="row">(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)<\/th>/g)||[]).length===12,'Ireland station comparison needs twelve months');
assert(ireland.includes('The score above uses Dublin weather.')&&irelandSection.includes('miss the wetter Atlantic coast'),'Ireland score and coverage limits');
assert(!ireland.includes('Prices and crowds are at their lowest.')&&!/[✦✿☀🌷]/u.test(ireland),'Ireland unsupported price claim and pictographs');
for(const station of require('../climate/ireland-met-eireann.json'))assert(irelandSection.includes(station.station)&&irelandSection.includes(station.source.url),station.name+' station source visible');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/ireland/</loc><lastmod>2026-10-29</lastmod>'),'Ireland sitemap lastmod');
const singaporeSection=singapore.match(/<section class="guide-section" id="months">([\s\S]*?)<\/section>/)?.[1];
assert(singaporeSection && (singaporeSection.match(/<tr><th scope="row">(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)<\/th>/g)||[]).length===12,'Singapore station table needs twelve months');
assert(singaporeSection.includes('Meteorological Service Singapore climate station means')&&singaporeSection.includes('older separate weather inputs'),'Singapore source and score limit');
assert(singapore.includes('February has the least rain on average.')&&!singapore.includes('February to April is usually the driest')&&!singapore.includes('thinner crowds and better rates'),'Singapore seasonal and price claims');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/singapore/</loc><lastmod>2026-10-28</lastmod>'),'Singapore sitemap lastmod');
const uaeSection=uae.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(uaeSection && (uaeSection.match(/<tr>/g)||[]).length===13,'UAE regional table needs twelve months');
assert(uae.includes('The score above uses Dubai.')&&uae.includes('These city estimates do not describe mountain trails or the sea.'),'UAE score and coverage limits');
assert(!uae.includes('A little cooler and good for hiking')&&!uae.includes('heavily discounted')&&!/[✦✿☀🌷]/u.test(uae),'UAE unsupported claims and pictographs');
assert.deepEqual(require('../storybook/data.json').find(c=>c.iso===784).markers,[],'UAE month controls have no Unicode pictographs');
for(const city of require('../climate/uae.json'))assert(uaeSection.includes(city.name)&&uaeSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' UAE source visible');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/uae/</loc><lastmod>2026-10-27</lastmod>'),'UAE sitemap lastmod');
const koreaSection=southKorea.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(koreaSection && (koreaSection.match(/<tr>/g)||[]).length===13,'South Korea station comparison needs twelve months');
assert(southKorea.includes('The score above uses Seoul.')&&koreaSection.includes('miss Jeju, mountains and sea conditions'),'South Korea score and coverage limits');
assert(!southKorea.includes('the highest prices')&&!/[✦✿☀🌷]/u.test(southKorea),'South Korea unsupported price claim and pictographs');
for(const city of require('../climate/south-korea-wmo.json'))assert(koreaSection.includes(city.name)&&koreaSection.includes(city.source.url),city.name+' station source visible');
assert.deepEqual(require('../storybook/data.json').find(c=>c.iso===410).markers,[],'South Korea month controls have no Unicode pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/south-korea/</loc><lastmod>2026-11-13</lastmod>'),'South Korea sitemap lastmod');
const swissSection=switzerland.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(swissSection,'Switzerland station comparison missing');
assert.equal((swissSection.match(/<tr>/g)||[]).length,13,'Switzerland table needs twelve months');
assert(switzerland.includes('The score above uses Zurich.')&&swissSection.includes('miss many Alpine valleys and peaks'),'Swiss score and coverage limits');
assert(!switzerland.includes('shoulder seasons are cheaper')&&!switzerland.includes('deepest, most reliable snow')&&!/[✦✿☀🌷]/u.test(switzerland),'Swiss unsupported claims and pictographs');
assert.deepEqual(require('../storybook/data.json').find(c=>c.iso===756).markers,[],'Swiss month controls must not show Unicode pictographs');
for(const city of require('../climate/switzerland.json'))assert(swissSection.includes(city.name)&&swissSection.includes(city.source.url),city.name+' Swiss station source visible');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/switzerland/</loc><lastmod>2026-10-21</lastmod>'),'Switzerland sitemap lastmod');
const croatia=read(path.join(root,'country/croatia/index.html'));
const croatiaSection=croatia.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(croatiaSection,'Croatia regional comparison missing');
assert.equal((croatiaSection.match(/<tr>/g)||[]).length,13,'Croatia table has header and twelve months');
assert(croatia.includes('The weather score uses Split.')&&croatiaSection.includes('miss the islands, Plitvice and mountain weather'),'Croatia score and coverage limits');
assert(croatia.includes('Top Split scores')&&!croatia.includes('What is on, and when')&&!/[✦✿☀🌷]/u.test(croatia),'Croatia labels, repeated section and pictographs');
for(const city of require('../climate/croatia.json'))assert(croatiaSection.includes(city.name)&&croatiaSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
const greeceSection=greece.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(greeceSection,'Greece regional comparison missing');
assert.equal((greeceSection.match(/<tr>/g)||[]).length,13,'Greece table has header and twelve months');
assert(greece.includes('The score above uses Athens.')&&greeceSection.includes('miss the Cyclades, mountain weather and sea conditions'),'Greece score and coverage limits');
assert(!greece.includes('cheaper rates')&&!/[✦✿☀🌷]/u.test(greece),'Greece unsupported price claim and pictographs');
for(const city of require('../climate/greece.json'))assert(greeceSection.includes(city.name)&&greeceSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
const thailand=read(path.join(root,'country/thailand/index.html'));
const netherlands=read(path.join(root,'country/netherlands/index.html'));
const netherlandsSection=netherlands.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(netherlandsSection,'Netherlands station comparison missing');
assert.equal((netherlandsSection.match(/<tr>/g)||[]).length,13,'Netherlands table has header and twelve months');
assert(netherlands.includes('The score above uses Amsterdam.')&&netherlandsSection.includes('miss many cities and islands'),'Netherlands score and coverage limits');
assert(!netherlands.includes('cheaper, quieter')&&!/[✿☀🌷]/u.test(netherlands),'Netherlands unsupported price and pictographs');
assert(netherlands.includes('Amsterdam weather by month')&&!netherlands.includes('What is on, and when'),'Netherlands heading and repeated section');
assert.equal(publicData.find(r=>r.iso===528).markers.length,0,'Netherlands month labels have no unrelated blossom or sun pictographs');
for(const city of require('../climate/netherlands-knmi.json'))assert(netherlandsSection.includes(city.name)&&netherlandsSection.includes(city.source.url),city.name+' station source visible');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/netherlands/</loc><lastmod>2026-10-19</lastmod>'),'Netherlands sitemap lastmod');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/thailand/</loc><lastmod>2026-10-18</lastmod>'),'Thailand sitemap lastmod');
const thailandSection=thailand.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(thailandSection,'Thailand regional comparison missing');
assert.equal((thailandSection.match(/<tr>/g)||[]).length,13,'Thailand table has header and twelve months');
assert(thailand.includes('The score above uses Bangkok.')&&thailandSection.includes('miss inland areas, mountains and many islands'),'Thailand score and coverage limits');
assert(!thailand.includes('busiest and priciest')&&!thailand.includes('cheaper travel')&&!/[✦✿☀🌷]/u.test(thailand),'Thailand unsupported claims and pictographs');
for(const city of require('../climate/thailand.json')){
 assert(thailandSection.includes(city.name)&&thailandSection.includes(city.source.url),city.name+' source visible');
 assert.equal(city.source.provider,'Thai Meteorological Department');
 assert.equal(city.source.period,'1991-2020');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
}
const portugal=read(path.join(root,'country/portugal/index.html'));
const portugalSection=portugal.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(portugalSection,'Portugal regional comparison missing');
assert.equal((portugalSection.match(/<tr>/g)||[]).length,13,'Portugal table has header and twelve months');
assert(portugal.includes('The score above uses Lisbon weather.')&&portugalSection.includes('do not show Madeira, the Azores, mountains or sea conditions'),'Portugal score and coverage limits');
assert(!portugal.includes('cheaper rates and fewer crowds')&&!/[✦✿☀🌷]/u.test(portugal),'Portugal unsupported price claim and pictographs');
for(const city of require('../climate/portugal.json'))assert(portugalSection.includes(city.name)&&portugalSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' IPMA source visible');
const saudiSection=saudi.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(saudiSection,'Saudi city comparison missing');
assert.equal((saudiSection.match(/<tr>/g)||[]).length,13,'Saudi table has header and twelve months');
assert(saudi.includes('The score above uses Riyadh weather.')&&saudiSection.includes('Aseer highlands are outside this table'),'Saudi score and coverage limits');
assert(!saudi.includes('The quietest, cheapest stretch of the year.')&&!/[✿☀🌷]/u.test(saudi),'Saudi copy and pictographs');
for(const city of require('../climate/saudi-arabia.json')) assert(saudiSection.includes(city.name)&&saudiSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
const brazil=read(path.join(root,'country/brazil/index.html'));
assert(brazil.includes('The score above uses Rio weather.')&&brazil.includes('Manaus and the Amazon')&&brazil.includes('May to September is drier'),'Brazil regional limits');
assert(brazil.includes('Brazil sources and limits')&&brazil.includes('https://www.gov.br/turismo/'),'Brazil source disclosure');
assert(!brazil.includes('The Amazon and the Pantanal')&&!brazil.includes('The quietest, cheapest stretch of the year.')&&!/[✿☀🌷]/u.test(brazil),'Brazil broad claims and pictographs');
const china=read(path.join(root,'country/china/index.html'));
const chinaSection=china.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(chinaSection,'China regional table missing');
assert.equal((chinaSection.match(/<tr>/g)||[]).length,13,'China table has header and twelve months');
assert(china.includes('The score above uses Beijing.')&&chinaSection.includes('Tibet, Xinjiang, Hainan'),'China score and coverage limits');
assert(!china.includes('mild, dry weather across most of the country')&&!/[✿☀🌷]/u.test(china),'China broad claim and pictographs');
for(const city of require('../climate/china.json')){
 assert(chinaSection.includes(city.name.replaceAll("'",'&#39;'))&&chinaSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
 assert.equal(city.source.period,'2001-2020');
 assert(city.lat>18&&city.lat<54&&city.lng>73&&city.lng<135,city.name+' plausible China coordinates');
 assert(city.units?.hi?.includes('degrees C')&&city.units?.pr?.includes('mm'),city.name+' units recorded');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
 for(let m=0;m<12;m++)assert(city.hi[m]>=city.lo[m]&&city.hi[m]<50&&city.lo[m]>-40&&city.pr[m]>=0&&city.pr[m]<1000,city.name+' plausible month '+m);
}
const uk=read(path.join(root,'country/uk/index.html'));
const ukSection=uk.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(ukSection,'UK regional table missing');
assert.equal((ukSection.match(/<tr>/g)||[]).length,13,'UK table has header and twelve months');
assert(uk.includes('The score above uses London.')&&ukSection.includes('cannot describe the Highlands'),'UK score and coverage limits');
for(const city of require('../climate/uk.json')){
 assert(ukSection.includes(city.name)&&ukSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
 assert.equal(city.source.period,'1991–2020');
 assert(city.lat>50&&city.lat<56.5&&city.lng> -6.5&&city.lng<0,city.name+' plausible UK coordinates');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
 for(let m=0;m<12;m++)assert(city.hi[m]>=city.lo[m]&&city.hi[m]<40&&city.lo[m]>-20&&city.pr[m]>=0&&city.pr[m]<500,city.name+' plausible month '+m);
}
const mexicoSection=mexico.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(mexicoSection,'Mexico regional table missing');
assert.equal((mexicoSection.match(/<tr>/g)||[]).length,13,'Mexico table has header and twelve months');
assert(mexico.includes('The score above uses Mexico City.')&&mexico.includes('Storm dates show a season, not a local forecast.'),'Mexico score and storm limits');
assert(!mexico.includes('The quietest, cheapest stretch of the year.')&&!/[✿☀🌷]/u.test(mexico),'Mexico copy and pictographs');
for(const city of require('../climate/mexico.json')){
 assert(mexicoSection.includes(city.name)&&mexicoSection.includes(city.source.url.replaceAll('&','&amp;')),city.name+' source visible');
 assert.equal(city.source.period,'2001-2020');
 assert(city.lat>14&&city.lat<33&&city.lng> -118&&city.lng< -86,city.name+' inside Mexico bounds');
 assert(city.units?.hi?.includes('degrees C')&&city.units?.pr?.includes('mm'),city.name+' units recorded');
 for(const key of ['hi','lo','pr'])assert.equal(city[key].length,12,city.name+' '+key);
 for(let m=0;m<12;m++)assert(city.hi[m]>=city.lo[m]&&city.hi[m]<50&&city.lo[m]>-20&&city.pr[m]>=0&&city.pr[m]<1000,city.name+' plausible month '+m);
}
const malaysia=read(path.join(root,'country/malaysia/index.html'));
const australia=read(path.join(root,'country/australia/index.html'));
const australiaSection=australia.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(australiaSection,'Australia regional comparison missing');
assert.equal((australiaSection.match(/<tr>/g)||[]).length,13,'Australia table needs twelve months');
assert(australiaSection.includes('Sydney\'s comfort score uses older separate inputs')&&australia.includes('Sydney\'s score above cannot rate the whole country'),'Australia score limit');
assert(!/clear water, calm seas|better prices than|worst of the stinger season|[✦✿☀🌷]/u.test(australia),'Australia unsupported claims and pictographs');
assert.deepEqual(require('../public-dist/storybook/data.json').find(c=>c.iso===36).markers,[],'Australia month controls must not show pictographs');
for(const place of require('../climate/australia-bom.json').places){
 assert(australiaSection.includes(place.name),place.name+' visible');
 for(const key of ['hi','lo','pr'])assert.equal(place[key].length,12,place.name+' '+key);
 for(let m=0;m<12;m++)assert(place.hi[m]>=place.lo[m]&&place.hi[m]<50&&place.lo[m]>-20&&place.pr[m]>=0&&place.pr[m]<1000,place.name+' plausible month '+m);
}
assert(australiaSection.includes('https://www.bom.gov.au/climate/australia/cities/'),'Australia primary source visible');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/australia/</loc><lastmod>2026-11-05</lastmod>'),'Australia sitemap lastmod');
const malaysiaSection=malaysia.match(/<section class="guide-section" id="regions">([\s\S]*?)<\/section>/)?.[1];
assert(malaysiaSection,'Malaysia regional comparison missing');
assert.equal((malaysiaSection.match(/<tr>/g)||[]).length,13,'Malaysia table needs twelve months');
assert(malaysiaSection.includes('The Kuala Lumpur score uses older separate inputs')&&malaysia.includes('The score above uses Kuala Lumpur'),'Malaysia score limit');
assert(!malaysia.includes('Rates climb in peak season')&&!malaysia.includes('calm, clear seas')&&!/[✦✿☀🌷]/u.test(malaysia),'Malaysia unsupported claims and pictographs');
for(const station of require('../climate/malaysia-wmo.json')){
 assert(malaysiaSection.includes(station.name)&&malaysiaSection.includes(station.source.url),station.name+' station and source visible');
 assert.equal(station.source.period,'1991-2020');
 for(const key of ['hi','lo','pr'])assert.equal(station[key].length,12,station.name+' '+key);
 for(let m=0;m<12;m++)assert(station.hi[m]>=station.lo[m]&&station.hi[m]<50&&station.lo[m]>-20&&station.pr[m]>=0&&station.pr[m]<1000,station.name+' plausible month '+m);
}
assert.deepEqual(require('../storybook/data.json').find(c=>c.iso===458).markers,[],'Malaysia month controls must not show pictographs');
assert(read(path.join(root,'sitemap.xml')).includes('<loc>https://gowhereandwhen.com/country/malaysia/</loc><lastmod>2026-11-02</lastmod>'),'Malaysia sitemap lastmod');
console.log(`Passed: ${expectedUrls} canonical pages, unique metadata, crawlable internal links/assets/fragments, schema JSON, archive noindex, 404 and retained island/booking surfaces.`);
