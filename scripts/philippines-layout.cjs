// Reading order and layout for the Philippines guide: when to go, where to stay, then how to get around.
const fs=require('node:fs'),path=require('node:path'),guideIcon=require('./guide-icon.cjs');

const source=(url,label)=>`<a href="${url}" rel="nofollow noopener" target="_blank">${label}</a>`;
const card=(icon,title,when,text)=>`<article>${icon?guideIcon(icon):''}<h3>${title}</h3>${when?`<p class="visit-window">${when}</p>`:''}<p>${text}</p></article>`;
const section=(id,title,body)=>`<section class="guide-section"${id?` id="${id}"`:''}><div class="wrap"><h2>${title}</h2>${body}</div></section>`;

const bestFor=section('best-for','Best time to visit the Philippines for',`<div class="trip-grid">${[
 card('sun','Beaches and islands','December to May','January to April is the driest, calmest stretch for Boracay, Palawan and the Visayas.'),
 card('waves','Diving','Dry season','The clearest water. Tubbataha Reef opens only from March to June.'),
 card('fish','Whale sharks','November to May','Look off Donsol and the southern islands in the calmer dry months.'),
 card('users','Fewer crowds','June','Go before the worst of the storms, for greener landscapes.'),
].join('')}</div>`);

const watchOut=section('watch-out','Watch out',`<div class="trip-grid">${[
 card('','Typhoon season','June to November','The risk is highest from July to October. Leave room to change plans.'),
 card('','Rainy season','May to October','Manila gets the most rain in August. Siargao is wetter in winter.'),
 card('','Boat days','All year','Wind can stop boats on a dry day. Check for gale warnings first.'),
 card('','Scooters','All year','Rent only from a shop that gives you a helmet. Check that your insurance covers riding.'),
].join('')}</div>`);

const bohol=section('bohol','Bohol day trips',`<p class="lead">Tagbilaran is the ferry port and bus hub. Buses leave from Dao terminal.</p><div class="trip-grid">${[
 card('mountain','Chocolate Hills','About 1.5 hours by bus','Ride to Carmen, then climb 214 steps to the view.'),
 card('ship','Loboc River','About 1 hour on the water','Lunch cruises leave from about 10am to 2:30pm. One guide lists ₱1,200, about CA$26.'),
 card('footprints','Alicia Panoramic Park','A full day','Hike a grassy ridge, about 2 km each way. The bus stops short of the trail, so plan a ride. You may need a local guide.'),
].join('')}</div><p class="bohol-note">Fees and hours change, and sources disagree. Carry cash, and ask about the last bus back before you set out.</p><details class="guide-sources"><summary>Sources for Bohol</summary><p>${[
 source('https://suroy.ph/chocolate-hills-bohol/','Chocolate Hills steps and fees'),
 source('https://thepinaysolobackpacker.com/bohol-tourist-spot/','Bus to Carmen'),
 source('https://suroy.ph/loboc-river-cruise-church-bohol/','Loboc cruise price and times'),
 source('https://bohol-philippines.com/alicia-panoramic-park-tour/','Alicia trail and guide rule'),
 source('https://pamasahe.com/routes/tagbilaran-ubay-via-jagna-southern-star-bus-transit-schedule-fares','Bohol bus times'),
].join(' · ')} · Checked December 2026. Some guides list a ₱150 Chocolate Hills entry fee. Another says it is on hold.</p></details>`);

const css=`.philippines-guide .stay-tab{display:none}
.philippines-guide .seo-breadcrumb{padding-inline:max(20px,calc((100% - 1140px)/2))}
.philippines-guide .guide-opening{max-width:none;padding-inline:max(20px,calc((100% - 1140px)/2))}
.philippines-guide .guide-intro{margin-inline:0}
.philippines-guide .guide-section>.wrap.prose{max-width:1140px!important}
.philippines-guide .trip-grid{gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.philippines-guide .trip-grid article>.guide-icon{width:48px;height:48px;padding:10px;border-radius:17px;background:#e0edf1;color:#32718c}
.philippines-guide .panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:28px}
.philippines-guide .panels .panel{border:0;padding:0}
.philippines-guide #best-for,.philippines-guide #cities,.philippines-guide #getting-around,.philippines-guide #longer-stays{background:var(--surface)}
.philippines-guide .bohol-note,.philippines-guide .table-note{margin-top:24px;max-width:75ch}
.philippines-guide #getting-around .trip-grid{margin-top:28px}
.philippines-guide .booking-activities{margin:32px 0 0}
.philippines-guide .island-where{font-size:1rem;color:var(--muted);margin-bottom:8px}
.philippines-guide .island-price-label{font-weight:900}
.philippines-guide .next-guides{margin-bottom:20px}
.philippines-guide .faq details .a{margin-top:10px;max-width:75ch}
.philippines-guide .guide-sources summary:after{content:' +'}
.philippines-guide .guide-sources[open] summary:after{content:' −'}
.philippines-guide .foot{padding:44px 24px}
.philippines-guide .foot .cols{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(140px,.7fr) minmax(0,1fr);gap:36px}
.philippines-guide .foot .brand{margin-bottom:14px}
.philippines-guide .foot .brand>.dot:has(i:empty){display:none}
.philippines-guide .foot h3{font-size:1rem;margin:0 0 14px}
.philippines-guide .foot p{line-height:1.6;max-width:48ch}
@media(min-width:700px){.philippines-guide .month-inside>p{display:none}}
@media(max-width:699px){.philippines-guide .guide-tabs .stay-shortcut{display:none}.philippines-guide .stay-tab{display:flex}.philippines-guide .guide-tabs>div{gap:20px;padding-right:32px;-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 40px),transparent)}.philippines-guide .guide-opening,.philippines-guide .seo-breadcrumb{padding-inline:20px}.philippines-guide .trip-grid{gap:14px}.philippines-guide .trip-grid article{padding:16px}.philippines-guide .trip-grid h3{margin-bottom:6px}.philippines-guide .trip-grid p+p{margin-top:4px}.philippines-guide .trip-grid article:has(>.guide-icon){display:grid;grid-template-columns:44px 1fr;column-gap:14px}.philippines-guide .trip-grid article>.guide-icon{width:44px;height:44px;margin:0;grid-row:1 / span 3}.philippines-guide .trip-grid article:has(>.guide-icon)>:not(.guide-icon){grid-column:2}.philippines-guide .foot{padding:32px 20px}.philippines-guide .foot .cols{grid-template-columns:1fr;gap:28px}}`;

module.exports=function philippinesLayout(out){
 const file=path.join(out,'country/philippines/index.html');
 let html=fs.readFileSync(file,'utf8');
 const swap=(from,to)=>{if(!html.includes(from))throw Error(`Philippines layout: missing ${from.slice(0,70)}`);html=html.replaceAll(from,()=>to);};

 // Sections never nest once the opening block is done, so the body splits cleanly.
 const start=html.search(/<section class="guide-section"/),end=html.indexOf('</main>');
 const parts=html.slice(start,end).match(/<section class="guide-section[\s\S]*?<\/section>/g);
 if(parts.join('')!==html.slice(start,end))throw Error('Philippines layout: content between sections would be lost');
 const take=text=>{const i=parts.findIndex(p=>p.includes(text));if(i<0)throw Error(`Philippines layout: missing section ${text}`);return parts.splice(i,1)[0];};
 const glance=take('<h2>The year at a glance</h2>'),islands=take('id="island-life"'),monthly=take('id="months"'),cities=take('id="cities"'),regions=take('<h2>Where you go changes when you go</h2>'),route=take('id="route"'),between=take('id="getting-around"'),longer=take('id="longer-stays"');
 take('<h2>Best time to visit the Philippines for</h2>');
 take('id="watch-out"');
 const events=take('<h2>What is on, and when</h2>'),faq=take('faq-section'),elsewhere=take('<h2>Where else, and when</h2>');
 let stay=take('id="stay"');
 let next=take('<h2>Plan another month or destination</h2>');
 if(parts.length)throw Error(`Philippines layout: ${parts.length} unplaced sections`);
 const activities=events.match(/<div class="booking-activities">[\s\S]*?<\/div><p class="booking-disclosure">[\s\S]*?<\/p><\/div>/)?.[0];
 const chips=elsewhere.match(/<div class="row">[\s\S]*?<\/div>/)?.[0];
 if(!activities||!chips)throw Error('Philippines layout: activity or guide links missing');
 stay=stay.replace(/<\/div><\/section>$/,()=>activities+'</div></section>');
 next=next.replace('</nav>',()=>'</nav>'+chips.replace('class="row"','class="row next-guides"'));
 html=html.slice(0,start)+[glance,bestFor,watchOut,monthly,cities,regions,islands,stay,route,between,bohol,longer,faq,next].join('')+html.slice(end);

 swap('<body class="game-guide">','<body class="game-guide philippines-guide">');
 swap('</head>',`<style>${css}</style></head>`);
 swap('<h2>the Philippines month by month</h2>','<h2>The Philippines month by month</h2>');
 swap('Your year in Philippines','Your year in the Philippines');
 swap('>the Philippines by month<','>The Philippines by month<');
 html=html.replace(/<nav aria-label="Guide sections" class="guide-tabs"><div>[\s\S]*?<\/div>/,'<nav aria-label="Guide sections" class="guide-tabs"><div><a href="#seasons">Seasons</a><a href="#months">By month</a><a href="#island-life">Islands</a><a href="#route">Route</a><a href="#getting-around">Ferries</a><a href="#bohol">Bohol</a><a href="#longer-stays">Long stays</a><a class="stay-tab" href="#stay">Where to stay</a></div>');

 // Location lines go under the island name; decorative labels above headings go.
 html=html.replace(/<p class="island-kicker">([^<]*)<\/p>(<h3 id="island-name-[^"]*">[^<]*<\/h3>)/g,'$2<p class="island-where">$1</p>');
 html=html.replace(/<p class="island-kicker">([^<]*)<\/p>(?=<p class="island-price">)/g,'<p class="island-price-label">$1</p>');
 html=html.replace(/<p class="island-kicker">[^<]*<\/p>/g,'');
 fs.writeFileSync(file,html);
};
