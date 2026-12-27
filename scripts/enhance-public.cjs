const guideIcon=require('./guide-icon.cjs');
// SEO and public delivery are built together; never mutate the source archives.
const fs=require('node:fs'),path=require('node:path'),{buildSync,transformSync}=require('esbuild');
const origin='https://gowhereandwhen.com',reviewed='2026-09-08';
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=value=>String(value||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
const link=(url,label)=>`<a data-canonical-link href="${url}">${esc(label)}</a>`;
module.exports=function enhancePublic(root,out){
 const all=JSON.parse(fs.readFileSync(path.join(root,'storybook/data.json')));
 const austria=all.find(r=>r.iso===40);austria.lead='<strong>Choose spring or autumn for cities, summer for lakes and hikes, or winter for skiing.</strong> Compare six places in the guide. The score uses Vienna.';
 const australia=all.find(r=>r.iso===36);australia.markers=[];
 const uae=all.find(r=>r.iso===784);uae.markers=[];uae.lead='<strong>For city walks, try November to March.</strong> Summer is hotter inland in Al Ain. Compare four places below.';
 const vietnam=all.find(r=>r.iso===704);vietnam.markers=[];vietnam.lead='<strong>For a north-to-south trip, compare March and April.</strong> Da Nang has much heavier rain in autumn than Ho Chi Minh City.';
 fs.writeFileSync(path.join(out,'storybook/data.json'),JSON.stringify(all));
 const guides=all.filter(r=>r.slug&&fs.existsSync(path.join(out,'country',r.slug,'index.html'))).sort((a,b)=>a.name.localeCompare(b.name));
 const css=fs.readFileSync(path.join(root,'storybook/fonts.css'),'utf8')+fs.readFileSync(path.join(root,'storybook/game.css'),'utf8')+fs.readFileSync(path.join(root,'scripts/seo.css'),'utf8');
 const style=`<style>${transformSync(css,{loader:'css',minify:true}).code}</style>`;
 const fontPreload='<link rel="preload" href="/storybook/assets/fonts/nunito-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>';
 const manifest=buildSync({entryPoints:[path.join(root,'storybook/app.js')],outdir:path.join(out,'storybook'),bundle:true,splitting:true,format:'esm',target:['es2022'],minify:true,sourcemap:'linked',metafile:true,entryNames:'app-[hash]',chunkNames:'chunk-[hash]',alias:{three:path.join(root,'play/vendor/three.module.js')},logLevel:'warning'}).metafile;
 const appOutput=Object.entries(manifest.outputs).find(([name,info])=>info.entryPoint?.endsWith('storybook/app.js')&&name.endsWith('.js'))[0];
 const appURL='/'+path.relative(out,path.resolve(appOutput)).split(path.sep).join('/');
 const schemas=(items)=>items.map(item=>`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...item}).replace(/</g,'\\u003c')}</script>`).join('');
 function common(html){
  html=html.replace(/<link\b[^>]*href="https:\/\/fonts\.[^"]*"[^>]*>/g,'').replace(/<link\b[^>]*href="[^"]*game\.css[^"]*"[^>]*>/,style+fontPreload);
  html=html.replace(/<script[^>]*type="importmap"[^>]*>.*?<\/script>/gs,'').replace(/<script[^>]*src="[^"]*delaunator[^>]*><\/script>/g,'');
  html=html.replace(/<script[^>]*src="[^"]*\/app\.js[^>]*><\/script>/g,`<script type="module" src="${appURL}"></script>`);
  // Existing Google Fonts connections and prototype navigation add no public value.
  html=html.replace(/<div class="version-return">\s*<\/div>/g,'');
  html=html.replace(/<div\b(?=[^>]*id="rpick")[^>]*>/g,tag=>tag.replace('role="tablist"','role="group"'));
  html=html.replace('</nav>',link('/country/','All guides')+'</nav>');
  html=html.replace(/<meta\b(?=[^>]*\bname="robots")[^>]*>/g,'<meta name="robots" content="index,follow,max-image-preview:large">');
  return html;
 }
 const monthLinks=()=>`<nav class="month-links" aria-label="Travel guides by month">${months.map(m=>link('/when/'+m.toLowerCase()+'/',m)).join('')}</nav>`;
 const footer=()=>`<footer class="seo-footer"><p>${link('/','World map')} · ${link('/country/','All country guides')} · ${link('/methodology/','How our ratings work')} · ${link('/travel-insurance/canada/','Travel insurance for Canadians')}</p><p>Seasonal planning estimates, not a forecast. Compare the named city and region before choosing your travel dates.</p><p>Made by <a href="https://tooaveragetools.com/">Too Average Tools</a></p></footer>`;
 function shell(title,description,url,body,extra=[]){return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | GoWhereAndWhen</title><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${origin+url}"><link rel="icon" href="/favicon.svg">${style+fontPreload}${schemas(extra)}</head><body class="directory-page"><header class="game-nav">${link('/','gowhereandwhen.com')}<nav aria-label="Main navigation">${link('/','World map')}${link('/country/','All guides')}</nav></header><main class="seo-content">${body}</main>${footer()}</body></html>`;}
 function save(url,html){const dest=path.join(out,url,'index.html');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);}
 function directory(){return [...new Set(guides.map(r=>r.region))].map(region=>`<section class="destination-region"><h2>${esc(region)}</h2><ul class="destination-list">${guides.filter(r=>r.region===region).map(r=>`<li>${link('/country/'+r.slug+'/','Best time to visit '+r.name)}<span>Monthly weather for ${esc(r.city)}</span></li>`).join('')}</ul></section>`).join('');}
 // Keep legacy designs accessible, but keep them out of search results.
 function excludeDrafts(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,item.name);if(item.isDirectory())excludeDrafts(p);else if(item.name.endsWith('.html')){let s=fs.readFileSync(p,'utf8');s=s.replace(/<meta\b(?=[^>]*\bname="robots")[^>]*>/g,'');s=s.replace('</head>','<meta name="robots" content="noindex,follow"></head>');fs.writeFileSync(p,s);}}}
 for(const dir of ['storybook','play','cartoon','bureau','prototypes','archive-v1','versions'])if(fs.existsSync(path.join(out,dir)))excludeDrafts(path.join(out,dir));
 let home=common(fs.readFileSync(path.join(out,'index.html'),'utf8'));
 home=home.replace(/<title>.*?<\/title>/,'<title>Best Time to Visit Anywhere: Travel Weather by Month | GoWhereAndWhen</title>');
 home=home.replace('</head>',schemas([{'@type':'WebSite','@id':origin+'/#website',name:'GoWhereAndWhen',url:origin+'/',description:'Compare monthly travel weather on an interactive world map and read destination guides.',inLanguage:'en'}])+'</head>');
 const featured=all.flatMap(r=>r.cities.filter(c=>c.featuredOrder).map(c=>({...c,country:r.name,iso:r.iso}))).sort((a,b)=>a.featuredOrder-b.featuredOrder);
 const cityDirectory=`<section class="featured-cities" id="popular-cities-guide"><h2>20 popular cities: find your best month</h2><p>The first ten are Euromonitor’s 2025 leaders by international arrivals. The remaining ten are additional major destinations, not verified ranks 11–20. <a href="https://www.euromonitor.com/newsroom/press-releases/december-2025/euromonitor-international-unveils-worlds-top-100-city-destinations-for-2025">Ranking source</a>.</p><p>Compare each city’s highest-scoring months for outdoor sightseeing, then open it on the heatmap. Weather comfort does not measure crowds, prices or the best season for every activity.</p><div class="table-scroll"><table><caption>City weather comparisons, using NASA POWER 2001–2020 averages</caption><thead><tr><th scope="col">City</th><th scope="col">Best weather window</th><th scope="col">Explore</th></tr></thead><tbody>${featured.map(c=>`<tr><th scope="row">${esc(c.name)}<small>${esc(c.country)}</small></th><td>${esc(c.bestTime)}</td><td>${link('/?'+new URLSearchParams({country:c.iso,city:c.name,m:c.months.reduce((best,x,i,a)=>x.score>a[best].score?i:best,0),heat:1}),'See monthly weather')}</td></tr>`).join('')}</tbody></table></div><p>${link('/methodology/','Climate sources and heatmap coverage')}</p></section>`;
 home=home.replace('</main>',`</main><section class="seo-content" id="travel-guides"><h1>Find the best time to visit your next destination</h1><p>Explore the map above or compare ${guides.length} country guides below. Each guide combines monthly weather for a named city with regional advice and seasonal activities. A high comfort score can help with sightseeing; it does not measure ski snow, hotel prices or crowds.</p>${cityDirectory}<h2>Where to go by month</h2>${monthLinks()}<p>${link('/methodology/','Understand the weather ratings and their limits')}</p><h2>Browse country guides</h2>${directory()}</section>${footer()}`);
 home=home.replace('<body class="world-page">','<body class="world-page"><a class="skip-link" href="#travel-guides">Skip the map and browse travel guides</a>');
 fs.writeFileSync(path.join(out,'index.html'),home);
 for(const r of guides){
  const file=path.join(out,'country',r.slug,'index.html');let html=common(fs.readFileSync(file,'utf8'));
  const title=r.slug==='luxembourg'?'Best Time to Visit Luxembourg: City Weather by Month':r.slug==='belgium'?'Best Time to Visit Belgium: Brussels, Ostend and Liège Weather':r.slug==='cyprus'?'Best Time to Visit Cyprus: Nicosia, Larnaka and Pafos Weather':r.slug==='bosnia-and-herzegovina'?'Best Time to Visit Bosnia and Herzegovina: Sarajevo and Mostar Weather':r.slug==='bahamas'?'Best Time to Visit the Bahamas: Nassau Weather by Month':r.slug==='slovenia'?'Best Time to Visit Slovenia: Weather by Place and Month':r.slug==='poland'?'Best Time to Visit Poland: Weather by Place and Month':r.slug==='morocco'?'Best Time to Visit Morocco: Weather by Place and Month':r.slug==='india'?'Best Time to Visit India: Weather by Region and Month':r.slug==='france'?'Best Time to Visit France: Paris, Riviera & Regional Weather':r.slug==='portugal'?'Best Time to Visit Portugal: Weather by Region and Month':r.slug==='ireland'?'Best Time to Visit Ireland: Weather by Place and Month':r.slug==='australia'?'Best Time to Visit Australia: Weather by Place and Month':r.slug==='austria'?'Best Time to Visit Austria: Cities, Alps & Skiing':r.slug==='thailand'?'Best Time to Visit Thailand: Weather by Coast and Month':r.slug==='netherlands'?'Best Time to Visit the Netherlands: Weather by Place and Month':r.slug==='croatia'?'Best Time to Visit Croatia: Weather by Place and Month':r.slug==='switzerland'?'Best Time to Visit Switzerland: Weather by Place and Month':r.slug==='south-korea'?'Best Time to Visit South Korea: Seoul and Busan Weather':r.slug==='uae'?'Best Time to Visit the UAE: Weather by Place and Month':r.slug==='mexico'?'Best Time to Visit Mexico: Weather by City and Month':r.slug==='uk'?'Best Time to Visit the UK: Weather by City and Month':r.slug==='china'?'Best Time to Visit China: Weather by City and Month':r.slug==='germany'?'Best Time to Visit Germany: Cities, Oktoberfest & Alps':`Best Time to Visit ${r.name}: Weather by Month`;
  html=html.replace(/<title>.*?<\/title>/,`<title>${esc(title)} | GoWhereAndWhen</title>`);
  html=html.replace('Find your best time to visit','Best time to visit');
  if(r.slug==='philippines'){
   const next='<section class="guide-section"><div class="wrap prose">\n<h2>Best time to visit the Philippines for</h2>';
   if(!html.includes(next))throw Error('Philippines section after the route changed');
   html=html.replace(next,require('./philippines-logistics.cjs')()+next);
   html=html.replace('<a href="#route">Route</a>','<a href="#route">Route</a><a href="#getting-around">Ferries</a><a href="#longer-stays">Long stays</a>');
  }
  if(r.slug==='cuba'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<h3>Hurricane season</h3><p class="mb-0">Aug to Nov.</p>','<h3>Atlantic hurricane season</h3><p class="mb-0">June to November; most active from mid-August to mid-October.</p>').replace('<h3>Rainy season</h3><p class="mb-0">Jun, Aug to Oct.</p>','<h3>Rainy season</h3><p class="mb-0">May to October.</p>');
   html=html.replace('<section class="guide-section" id="months">',`<section class="guide-section"><div class="wrap"><details class="guide-sources"><summary>Cuba sources and limits</summary><p>Cuba's rainy season runs May to October. The Atlantic hurricane season runs June to November, with most activity from mid-August to mid-October. The monthly weather score uses older curated Havana figures; its station and years have not been verified. It does not measure other regions, sea conditions, prices or current storm risk.</p><p><a href="https://alliancehydromet.org/wp-content/uploads/2025/03/20241020-CHD-Report-Cuba300924-v6.0en-Firmado-AEMET-INSMET.pdf">Cuba hydrometeorology report: climate regions and seasons</a> · <a href="https://www.nhc.noaa.gov/climo/">National Hurricane Center: Atlantic season</a> · Checked December 2026</p></details></div></section><section class="guide-section" id="months">`);
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-22"');
  }
  if(r.slug==='luxembourg'){
   html=html.replace('<body class="game-guide">','<body class="game-guide luxembourg-guide">');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./luxembourg-weather.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Weather</a><a href="#months">Months</a>');
   html=html.replace('Your year in Luxembourg','Luxembourg City weather by month').replace('Luxembourg month by month','Explore each month').replace('<div class="k">Best month</div>','<div class="k">Top city score</div>');
   for(const heading of ['The year at a glance','Best time to visit Luxembourg for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-16"');
  }
  if(r.slug==='belgium'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./belgium-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>').replace('<a href="#cities">By city</a>','');
   html=html.replace('Your year in Belgium','Brussels weather by month').replace('Belgium month by month','Brussels weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Brussels score</div>');
   for(const heading of ['The year at a glance','Best time to visit Belgium for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-15"');
  }
  if(r.slug==='cyprus'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./cyprus-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>').replace('<a href="#cities">By city</a>','');
   html=html.replace('Your year in Cyprus','Nicosia weather by month').replace('Cyprus month by month','Nicosia weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Nicosia score</div>');
   for(const heading of ['The year at a glance','Best time to visit Cyprus for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-13"');
  }
  if(r.slug==='bosnia-and-herzegovina'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./bosnia-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Bosnia and Herzegovina','Sarajevo weather by month').replace('Bosnia and Herzegovina month by month','Sarajevo weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Sarajevo score</div>');
   for(const heading of ['The year at a glance','Best time to visit Bosnia and Herzegovina for'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace('<h2>What is on, and when</h2>','<h2>Explore Sarajevo</h2>').replace('<div class="grid grid--2"></div>','');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-09"');
  }
  if(r.slug==='slovenia'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./slovenia-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Slovenia','Ljubljana weather by month').replace('Slovenia month by month','Ljubljana weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Ljubljana score</div>');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Slovenia for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-29"');
  }
  html=html.replace(/(<div class="guide-intro">[\s\S]*?<\/div>)/,`$1<p class="rating-context">Weather scores use ${esc(r.city)} as a reference. They are not forecasts or measures of snow, prices or crowds. ${link('/methodology/','How to use these ratings')}</p>`);
  html=html.replace('Either side of peak, with thinner crowds and better rates.','Other months to compare; prices and crowds depend on your destination and dates.');
  html=html.replace('Rates climb in peak season, so the best-weather months pay to book early. Shoulder and low months are the value windows.','Compare actual rates for your travel dates. The weather scores above do not predict accommodation prices or availability.');
  html=html.replace('<span>Best month</span>','<span>Top weather score</span>');
  html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(tag,json)=>{const item=JSON.parse(json);if(item['@type']==='FAQPage')return '';if(item['@type']==='Article'){item.headline=title;item.dateModified=r.slug==='philippines'?'2026-12-27':r.slug==='cuba'?'2026-12-22':r.slug==='luxembourg'?'2026-12-16':r.slug==='belgium'?'2026-12-15':r.slug==='cyprus'?'2026-12-13':r.slug==='japan'?'2026-10-07':reviewed;item.author.url=origin+'/methodology/';}return schemas([item]);});
  // A visible breadcrumb matches the existing BreadcrumbList data.
  html=html.replace('<div class="guide-opening">',`<nav class="seo-breadcrumb" aria-label="Breadcrumb">${link('/','Home')} / ${link('/country/','Country guides')} / <span aria-current="page">${esc(r.name)}</span></nav><div class="guide-opening">`);
  html=html.replace('</main>',`<section class="guide-section"><div class="wrap"><h2>Plan another month or destination</h2>${monthLinks()}<p>${link('/country/','Browse all '+guides.length+' country guides')} · ${link('/methodology/','Sources, editorial approach and weather methodology')}</p></div></section></main>`);
  if(r.slug==='poland'){
   const poland=require('../climate/poland-imgw.json'),warsaw=poland[0];
   for(const key of ['hi','lo','pr'])if(warsaw[key].some((value,i)=>value!==r[key][i]))throw Error('Poland Warsaw map and official station data differ: '+key);
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./poland-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Poland','Warsaw weather by month').replace('Poland month by month','Warsaw weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Warsaw score</div>');
   for(const heading of ['Where you go changes when you go','Best time to visit Poland for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">City walks</div><span class="stub__v">May–Jun, Sep</span><p>Milder days in Warsaw and Kraków.</p></div><div class="stub"><div class="stub__band k-good">Baltic coast</div><span class="stub__v">Jul–Aug</span><p>Kołobrzeg stays cooler than Warsaw.</p></div><div class="stub"><div class="stub__band k-fair">Tatras</div><span class="stub__v">Summer rain</span><p>Check trails before a hike.</p></div></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-29"');
  }
  if(r.slug==='morocco'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./morocco-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('Your year in Morocco','Marrakech weather by month').replace('Morocco month by month','Marrakech weather by month').replace('The year at a glance','Marrakech at a glance').replace('<div class="k">Best month</div>','<div class="k">Top Marrakech score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Marrakech and Fez</div><span class="stub__v">Mar–May, Sep–Nov</span><p>Milder city walks.</p></div><div class="stub"><div class="stub__band k-good">Agadir</div><span class="stub__v">Jun–Aug</span><p>Milder than inland cities.</p></div><div class="stub"><div class="stub__band k-fair">Ouarzazate</div><span class="stub__v">Spring, autumn</span><p>Summer days run hot.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-25"');
  }
  if(r.slug==='india'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./india-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in India','Delhi weather by month').replace('India month by month','Delhi weather by month').replace('The year at a glance','Delhi at a glance').replace('<div class="k">Best month</div>','<div class="k">Top Delhi score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Delhi and Jaipur</div><span class="stub__v">Nov–Feb</span><p>Cooler days for city walks.</p></div><div class="stub"><div class="stub__band k-good">Goa</div><span class="stub__v">Dec–Mar</span><p>Less rain; check the sea.</p></div><div class="stub"><div class="stub__band k-fair">Kochi</div><span class="stub__v">Dec–Mar</span><p>Less rain, but warm days.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>Best time to visit India for<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('<h2>Watch out</h2>','<h2>Delhi weather notes</h2>').replace('<a href="#watch-out">Watch out</a>','<a href="#watch-out">Delhi notes</a>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-24"');
  }
  if(r.slug==='malta'){
   const malta=require('../climate/malta-nso.json');
   if(malta.hi.length!==12||malta.lo.length!==12||malta.pr.length!==12||malta.hi.some((v,i)=>v<malta.lo[i]||v>45||malta.pr[i]<0))throw Error('Malta station data incomplete');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('Your year in Malta','Luqa weather by month').replace('Malta month by month','Luqa weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Luqa score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">City walks</div><span class="stub__v">Apr–May, Oct</span><p>Milder days for Valletta and Mdina.</p></div><div class="stub"><div class="stub__band k-good">Beach days</div><span class="stub__v">Jul–Aug</span><p>Hot and almost dry. Check the sea.</p></div><div class="stub"><div class="stub__band k-fair">Wetter months</div><span class="stub__v">Nov–Jan</span><p>Pack for rain. Days stay mild.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('The quietest, cheapest stretch of the year.','More rain at Luqa. Compare current prices for your dates.');
   html=html.replace('<section class="guide-section" id="months">',`<section class="guide-section"><div class="wrap"><details class="guide-sources"><summary>Sources and weather limits</summary><p>Luqa Airport weather averages, 1991–2020. Highs and lows are daily averages; rain is the average monthly total. One station cannot show every coast or sea conditions. These are past averages, not a forecast.</p><p><a href="${malta.url}">Malta NSO climate profile, Table 1.1</a> · <a href="https://www.visitmalta.com/en/activities-and-sports/">Visit Malta: outdoor activities</a> · <a href="https://www.visitmalta.com/en/experience-the-sea/">Visit Malta: sea and beaches</a> · <a href="https://www.visitmalta.com/en/experience-gozo/">Visit Malta: Gozo</a> · Checked November 2026</p></details></div></section><section class="guide-section" id="months">`);
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-20"');
  }
  if(r.slug==='bahamas'){
   const bahamas=require('../climate/bahamas-met.json');
   for(const key of ['hi','lo','pr'])if(bahamas[key].length!==12)throw Error('Bahamas station data incomplete');
   if(bahamas.hi.some((v,i)=>v<bahamas.lo[i]||v>50||bahamas.pr[i]<0))throw Error('Bahamas station data implausible');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('Your year in Bahamas','Nassau weather by month').replace('Bahamas month by month','Nassau weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Nassau score</div>');
   html=html.replace('Where to stay in Bahamas','Where to stay in the Bahamas');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Drier days</div><span class="stub__v">Dec–Apr</span><p>Less rain at Nassau Airport.</p></div><div class="stub"><div class="stub__band k-good">Rain increases</div><span class="stub__v">May–Jun</span><p>June has the highest monthly rain average.</p></div><div class="stub"><div class="stub__band k-fair">Storm planning</div><span class="stub__v">Jun–Nov</span><p>Check current warnings and booking terms.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>Best time to visit Bahamas for<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('The quietest, cheapest stretch of the year.','Warm, wet Nassau days. Check current plans.');
   html=html.replace('<section class="guide-section" id="months">',`<section class="guide-section"><div class="wrap"><details class="guide-sources"><summary>Sources and weather limits</summary><p>Nassau Airport averages, 1991–2020. Daily highs and lows and monthly rain were converted from Fahrenheit and inches. The score uses Nassau only; it does not rate other islands, sea conditions or storm safety. Past averages are not a forecast.</p><p><a href="${bahamas.url}">Bahamas Department of Meteorology: Nassau station table</a> · <a href="https://www.nhc.noaa.gov/climo/">National Hurricane Center: Atlantic season</a> · <a href="https://www.tourismtoday.com/sites/default/files/docs/Stopover%20By%20Month%20and%20Island%20Comparision%202024%202023.pdf">Bahamas Ministry of Tourism: 2024 island stopovers</a> · <a href="https://www.bahamas.com/the-islands/the-exumas/about-exumas">Bahamas Tourism: Exumas</a> · Checked December 2026</p></details></div></section><section class="guide-section" id="months">`);
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-03"');
  }
  if(r.slug==='qatar'){
   const qatar=require('../climate/qatar-qcaa.json');
   for(const key of ['hi','lo','pr'])if(qatar[key].length!==12)throw Error('Qatar station data incomplete');
   if(qatar.hi.some((v,i)=>v<qatar.lo[i]||v>50||qatar.pr[i]<0))throw Error('Qatar station data implausible');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('Your year in Qatar','Doha weather by month').replace('Qatar month by month','Doha weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Doha score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Outdoor sights</div><span class="stub__v">Nov–Mar</span><p>Cooler Doha days.</p></div><div class="stub"><div class="stub__band k-good">Hotter days</div><span class="stub__v">Apr, Oct</span><p>Plan walks for cooler hours.</p></div><div class="stub"><div class="stub__band k-fair">Indoor plans</div><span class="stub__v">Jun–Sep</span><p>Very hot outside.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>Best time to visit Qatar for<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('The quietest, cheapest stretch of the year.','Very hot in Doha. Compare current prices for your dates.');
   html=html.replace('<section class="guide-section" id="months">',`<section class="guide-section"><div class="wrap"><details class="guide-sources"><summary>Sources and weather limits</summary><p>Doha International Airport averages, 1992–2021. Highs and lows are daily averages; rain is the average monthly total. The score uses Doha, not every coast or desert site. It does not show sea conditions. These are past averages, not a forecast.</p><p><a href="${qatar.url}">Qatar Civil Aviation Authority Climatological Atlas, Figure 2</a> · <a href="https://visitqatar.com/intl-en/about-qatar/climate">Visit Qatar: climate and seasons</a> · <a href="https://visitqatar.com/intl-en/about-qatar/doha">Visit Qatar: Doha sights</a> · Checked November 2026</p></details></div></section><section class="guide-section" id="months">`);
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-28"');
  }
  if(r.slug==='vietnam'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Compare 1991–2020 monthly highs and rain in Hanoi, Da Nang and Ho Chi Minh City. Pick a Vietnam region and month.">');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>For a north-to-south trip, compare March and April.</strong> Da Nang has much heavier rain in autumn than Ho Chi Minh City.$2');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Vietnam for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace('<section class="guide-section" id="months">',require('./vietnam-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Vietnam','Hanoi weather by month').replace('Vietnam month by month','Hanoi weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Hanoi score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Hanoi</div><span class="stub__v">Mar–Apr</span><p>Warm days before the wettest months.</p></div><div class="stub"><div class="stub__band k-good">Da Nang</div><span class="stub__v">Feb–Apr</span><p>Less rain than autumn.</p></div><div class="stub"><div class="stub__band k-fair">Ho Chi Minh City</div><span class="stub__v">Dec–Mar</span><p>Less rain, but hot days.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace(/<section class="guide-section faq-section">[\s\S]*?<\/section>/,'<section class="guide-section faq-section"><div class="wrap"><h2>Good to know</h2><div class="faq"><details><summary>When is a good time for a trip across Vietnam?</summary><div class="a">Compare March and April. Rain and heat still vary by region.</div></details><details><summary>When is Da Nang wettest?</summary><div class="a">October and November have its highest average monthly rain in this table.</div></details><details><summary>When is Ho Chi Minh City drier?</summary><div class="a">December to April has less rain than May to October. Days remain hot.</div></details></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-08"');
  }
  if(r.slug==='ireland'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>May to September brings mild days in Dublin.</strong> Rain varies by place. Compare three stations below.$2');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Ireland for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace('<section class="guide-section" id="months">',require('./ireland-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Ireland','Dublin weather by month').replace('Ireland month by month','Dublin weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Dublin score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Dublin weather</div><span class="stub__v">May–Sep</span><p>Milder days for city walks.</p></div><div class="stub"><div class="stub__band k-good">South and west</div><span class="stub__v">More rain</span><p>Pack for showers in every month.</p></div><div class="stub"><div class="stub__band k-fair">Atlantic coast</div><span class="stub__v">Local forecast</span><p>The three stations miss wetter coastal areas.</p></div></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace('Yes for cosy pubs, quiet sights and dramatic coasts, though the days are short and damp. Prices and crowds are at their lowest.','Yes, for city visits. Days are short and rain is common, especially on the Atlantic coast.');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-29"');
  }
  if(r.slug==='netherlands'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./netherlands-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('Your year in Netherlands','Amsterdam weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Amsterdam score</div>');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>Best time to visit the Netherlands for<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-19"');
  }
  if(r.slug==='switzerland'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('class="game-guide"','class="game-guide switzerland-guide"');
   html=html.replace('<section class="guide-section" id="months">',require('./switzerland-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('<a href="#seasons">Seasons</a>','');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('<a href="#whats-on">What is on</a>','');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('Switzerland month by month','Zurich weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Zurich score</div>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-21"');
  }
  if(r.slug==='south-korea'){
   html=html.replace('<body class="game-guide">','<body class="game-guide south-korea-guide">');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./south-korea-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in South Korea','Seoul weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Seoul score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Seoul walks</div><span class="stub__v">Apr–May, Oct</span><p>Milder days for city walks.</p></div><div class="stub"><div class="stub__band k-good">Busan winter</div><span class="stub__v">Dec–Feb</span><p>Warmer days than Seoul.</p></div><div class="stub"><div class="stub__band k-fair">Summer rain</div><span class="stub__v">Late Jun–Jul</span><p>Check rain and storm notices.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'').replace('<a href="#whats-on">What is on</a>','');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✦✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-13"');
  }
  if(r.slug==='croatia'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<section class="guide-section" id="months">',require('./croatia-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('<a href="#whats-on">What is on</a>','');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('<div class="stub__band k-ideal">Best months</div>','<div class="stub__band k-ideal">Top Split scores</div>');
   html=html.replace('<div class="stub__band k-good">Shoulder</div>','<div class="stub__band k-good">Other Split months</div>');
   html=html.replace('<div class="stub__band k-fair">Low season</div>','<div class="stub__band k-fair">Cooler in Split</div>');
   html=html.replace('The steadiest weather, peaking around Jun.','Split weather only. Compare the table for other places.');
   html=html.replace('Croatia month by month','Split weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Split score</div>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-20"');
  }
  if(r.slug==='china'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('class="game-guide"','class="game-guide china-guide"');
   html=html.replace('<a data-canonical-link href="/country/">All guides</a></nav>','</nav>');
   html=html.replace('<section class="guide-section" id="months">',require('./china-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Cities</a><a href="#months">Months</a>');
   html=html.replace('<a href="#seasons">Seasons</a>','<a href="#seasons">Scores</a>').replace('<a href="#watch-out">Watch out</a>','').replace('<a href="#stay" class="stay-shortcut">Where to stay ↗</a>','<a href="#stay" class="stay-shortcut">Stay</a>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Top Beijing scores</div><span class="stub__v">Apr–May · Sep–Oct</span><p>Compare heat and rain before you choose.</p></div><div class="stub"><div class="stub__band k-good">Other months</div><span class="stub__v">Mar · Jun–Aug</span><p>Summer gets hotter and wetter in Beijing.</p></div><div class="stub"><div class="stub__band k-fair">Cold in Beijing</div><span class="stub__v">Nov–Feb</span><p>Harbin can still suit an ice trip.</p></div></div></div></section>');
   html=html.replace('Your year in China','Beijing weather by month').replace('<div class="k">Best month</div>','<div class="k">Beijing top score</div>');
   html=html.replace('<div class="k">Warmest, Jul</div>','<div class="k">Beijing Jul high</div>').replace('<div class="k">Wettest, Aug</div>','<div class="k">Beijing Aug rain</div>').replace('<div class="k">Coldest, Jan</div>','<div class="k">Beijing Jan low</div>');
   html=html.replace('<h3>Rainy season</h3>','<h3>Beijing rain</h3>').replace('<h3>Hard cold</h3>','<h3>Beijing cold</h3>');
   html=html.replace('Pick a month, see where the weather is good. A planning guide built from climate normals, not a forecast.','Choose a city and month. Past weather is a guide, not a forecast.');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-09"');
  }
  if(r.slug==='japan'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('Your year in Japan','Tokyo weather by month').replace('<div class="k">Best month</div>','<div class="k">Tokyo top score</div>');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'<section class="guide-section" id="watch-out"><div class="wrap"><h2>Seasonal travel notes</h2><p>Rainy-season dates differ by region. Okinawa can start in May; much of Japan gets rain in June and July.</p><p>Typhoons are most frequent near Japan from July to October. Check current weather alerts before travel.</p></div></section>');
  }
  if(r.slug==='france'){
   html=html.replace('class="game-guide"','class="game-guide france-design-sample"');
  html=html.replace('Pick a month, see where the weather is good. A planning guide built from climate normals, not a forecast.','Pick a month. Find your next trip.');
  html=html.replace(/Figures are long run averages for a hub city, here ([^.]+)\. Real conditions vary by region and year\. (?:Some booking links earn us a commission, at no extra cost to you|Some links are affiliate links)\./,'Weather guide for $1, not a forecast. Other regions may differ.</p><p>Booking links may earn us a commission, at no extra cost to you.');


   html=html.replace('Spring brings lavender fields and gentler heat.','Lavender flowers in summer; dates vary by altitude and the season.');
   html=html.replace('far shorter queues than the July to August peak','a different balance of weather and seasonal demand');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>Try May–June or September.</strong> Explore cities, coast and wine country. Use the map below to choose your stops.$2');
   html=html.replace('<section class="guide-section" id="months">',require('./france-combined-guide.cjs')(r)+'<section class="guide-section" id="months">');
   html=html.replace('France month by month','France weather by month: Paris');
   html=html.replace('Your year in France','Paris weather, by month');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,`<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">City breaks</div><span class="stub__v">Spring · Autumn</span><p>Walks, parks and local food.</p></div><div class="stub"><div class="stub__band k-great">Seasonal trips</div><span class="stub__v">Choose a reason</span><p>Carnival, harvest visits or Christmas markets.</p></div><div class="stub"><div class="stub__band k-good">How we rate</div><span class="stub__v">More than weather</span><p>Weather + activities + events. <a href="#route">See each city's reason</a>.</p></div></div></div></section>`);
   html=html.replace('Try May–June or September.</strong> Explore cities, coast and wine country. Use the map below to choose your stops.','Choose a month for your kind of trip.</strong> Our travel ratings combine weather, seasonal activities and events. Each city shows why.');

   html=html.replace('<a href="#months">By month</a>','<a href="#route">Plan your trip</a><a href="#months">By month</a>');
   html=html.replace('December to April in the Alps, with the most reliable snow in January and February.','Winter is the ski season, but opening dates and snow vary by resort and altitude. Check the resort’s current lift and snow reports.');
   html=html.replace("June and September for warm seas without the peak August crush along the Cote d'Azur.",'Compare June and September for a coastal trip. Air-temperature scores do not measure sea warmth or beach conditions.');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>Best time to visit France for<\/h2>[\s\S]*?<\/section>/,`<section class="guide-section"><div class="wrap"><h2>When to go, by trip</h2><div class="trip-grid"><article>${guideIcon('building')}<h3>City walks</h3><p class="visit-window">April–June · September</p><p>Explore Paris and Lyon in mild weather.</p></article><article>${guideIcon('sun')}<h3>The coast</h3><p class="visit-window">June · September</p><p>Try the Riviera. Sea warmth varies.</p></article><article>${guideIcon('grape')}<h3>Wine country</h3><p class="visit-window">September–October</p><p>Harvest time in the vineyards.</p></article><article>${guideIcon('snowflake')}<h3>Skiing</h3><p class="visit-window">Winter</p><p>Check snow and lift openings before you book.</p></article></div></div></section>`);
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,`<section class="guide-section" id="watch-out"><div class="wrap"><h2>Before you go</h2><div class="trip-grid"><article>${guideIcon('snowflake')}<h3>Winter chill</h3><p>Pack warm layers for Paris in December and January.</p></article><article>${guideIcon('umbrella')}<h3>Autumn rain</h3><p>Keep a rainy-day plan for Nice in October.</p></article></div></div></section>`);
   html=html.replace('>Watch out</a>','>Before you go</a>');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-09-26"');
  }
  if(r.slug==='austria'){
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>Choose spring or autumn for cities, summer for lakes and hikes, or winter for skiing.</strong> Compare six places below. The score above uses Vienna.$2');
   html=html.replace('Austria month by month','Austria weather by month: Vienna');
   html=html.replace('<section class="guide-section" id="months">',require('./austria-regions.cjs')()+fs.readFileSync(path.join(root,'scripts/austria-season-guide.html'),'utf8')+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Austria','Vienna weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Vienna score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Vienna weather</div><span class="stub__v">Apr–Jun · Sep</span><p>Higher scores for city walks.</p></div><div class="stub"><div class="stub__band k-good">Western Austria</div><span class="stub__v">Check rain</span><p>Salzburg and Bregenz are wetter in summer.</p></div><div class="stub"><div class="stub__band k-fair">Ski trip</div><span class="stub__v">Check the resort</span><p>Vienna weather does not rate ski snow.</p></div></div></div></section>');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Austria for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('December to March across the Tyrol and western Alps, with the deepest, most reliable snow at the higher resorts.','Late December to early March is the core ski season, according to Austria Tourism. Individual resorts can open earlier or close later; check their snow reports and lift openings.');
   html=html.replace('The quiet shoulder seasons are mild and cheaper.','Spring and autumn are useful options for city breaks; compare prices for your dates.');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-17"');
  }
  if(r.slug==='thailand'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('The best time to visit Thailand is the cool, dry season from November to February, with warm, sunny days.','Compare Bangkok, Chiang Mai, Phuket and Ko Samui weather by month. Rain peaks at different times on Thailand’s two coasts.');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>November to January suits Bangkok and Chiang Mai.</strong> For islands, compare Phuket and Ko Samui: their wettest months differ.$2');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>The year at a glance<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace('<section class="guide-section" id="months">',require('./thailand-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Thailand','Bangkok weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Bangkok score</div>');
   html=html.replace('Thailand month by month','Thailand weather by month: Bangkok');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Bangkok weather</div><span class="stub__v">Nov–Feb</span><p>Compare cooler city days.</p></div><div class="stub"><div class="stub__band k-good">Phuket coast</div><span class="stub__v">Nov–Apr</span><p>Less rain than its wet season.</p></div><div class="stub"><div class="stub__band k-fair">Ko Samui coast</div><span class="stub__v">Feb–Apr</span><p>Less rain than November.</p></div></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>Where you go changes when you go<\/h2>[\s\S]*?<\/section>/,'');
   html=html.replace(/<section class="guide-section"><div class="wrap prose">\s*<h2>Best time to visit Thailand for<\/h2>[\s\S]*?<\/section>/,'<section class="guide-section"><div class="wrap"><h2>Choose your trip</h2><div class="trip-grid"><article><h3>Bangkok and Chiang Mai</h3><p>Compare November to January for less heat and rain. Check Chiang Mai air quality later in the dry season.</p></article><article><h3>Phuket</h3><p>Compare November to April for less rain. Check sea conditions.</p></article><article><h3>Ko Samui</h3><p>Compare February to April. November is much wetter.</p></article></div></div></section>');
   html=html.replace(/<section class="guide-section"><div class="wrap">\s*<h2>What is on, and when<\/h2>[\s\S]*?<\/section>/,'<section class="guide-section"><div class="wrap"><h2>Songkran in April</h2><p>Thai New Year celebrations include water play. Bangkok and Chiang Mai are hot in April. Check local event dates.</p></div></section>');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace(/<section class="guide-section faq-section">[\s\S]*?<\/section>/,'<section class="guide-section faq-section"><div class="wrap"><h2>Good to know</h2><div class="faq"><details><summary>What is the best time to visit Thailand?</summary><div class="a">Compare November to January for Bangkok and Chiang Mai. Check Phuket and Ko Samui separately for islands.</div></details><details><summary>When is the monsoon in Thailand?</summary><div class="a">Phuket is wetter from May to October. Ko Samui has a later rain peak, especially in November.</div></details><details><summary>Is April a good time to visit Thailand?</summary><div class="a">April brings Songkran, but Bangkok and Chiang Mai are hot. Compare weather by place before you go.</div></details></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-18"');
  }
  if(r.slug==='malaysia'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replaceAll('Malaysia is warm and humid year round, with the best weather set by which coast you visit.','Compare Penang, Kota Bharu, Kuala Lumpur, Kuching and Kota Kinabalu weather by month. Rain peaks differ across Malaysia.');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>Choose a coast first.</strong> Penang is driest in January and February. Kota Bharu gets much wetter in November and December. Borneo has its own patterns.$2');
   html=html.replace('<section class="guide-section" id="months">',require('./malaysia-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Malaysia','Kuala Lumpur weather by month').replace('Malaysia month by month','Malaysia weather by month: Kuala Lumpur').replace('<div class="k">Best month</div>','<div class="k">Top Kuala Lumpur score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Kuala Lumpur weather</div><span class="stub__v">Jun–Jul</span><p>Higher city comfort scores.</p></div><div class="stub"><div class="stub__band k-good">Penang</div><span class="stub__v">Jan–Feb</span><p>Less rain at Bayan Lepas.</p></div><div class="stub"><div class="stub__band k-fair">East coast</div><span class="stub__v">Nov–Dec</span><p>Heavy rain at Kota Bharu.</p></div></div></div></section>');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Malaysia for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('Rates climb in peak season, so the best-weather months pay to book early. Shoulder and low months are the value windows.','Compare current rates for your dates. Weather cannot show the cheapest month.');
   html=html.replaceAll('Hot and very wet, monsoon rains.','Hot with frequent rain.');
   html=html.replace(/<section class="guide-section faq-section">[\s\S]*?<\/section>/,'<section class="guide-section faq-section"><div class="wrap"><h2>Good to know</h2><div class="faq"><details open><summary>What is the best time to visit Malaysia?</summary><div class="a">Choose a place first. Penang is driest in January and February; Kota Bharu is much wetter in November and December.</div></details><details><summary>When is the northeast monsoon in Malaysia?</summary><div class="a">November to March. It brings heavy rain to the east coast, western Sarawak and northeast Sabah.</div></details><details><summary>Is Borneo driest when Penang is driest?</summary><div class="a">No. Kuching is wettest in January, while Kota Kinabalu is much drier then.</div></details></div></div></section>');
   html=html.replace(/[✿☀🌷✦]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-02"');
  }
  if(r.slug==='australia'){
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>Choose a region first.</strong> Sydney and Melbourne suit spring or autumn city trips. Darwin and Cairns are much drier from May to October. Compare six places below.$2');
   html=html.replace('<section class="guide-section" id="months">',require('./australia-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Australia','Sydney weather by month').replace('Australia month by month','Australia weather by month: Sydney').replace('<div class="k">Best month</div>','<div class="k">Top Sydney score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Sydney weather</div><span class="stub__v">Aug–Oct</span><p>Higher city comfort scores.</p></div><div class="stub"><div class="stub__band k-good">Tropical north</div><span class="stub__v">May–Oct</span><p>Less rain in Darwin and Cairns.</p></div><div class="stub"><div class="stub__band k-fair">Red Centre</div><span class="stub__v">May–Sep</span><p>Cooler days near Alice Springs.</p></div></div></div></section>');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Australia for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace(/<section class="guide-section faq-section">[\s\S]*?<\/section>/,'<section class="guide-section faq-section"><div class="wrap"><h2>Good to know</h2><div class="faq"><details open><summary>What is the best time to visit Australia?</summary><div class="a">Choose a region first. Sydney and Melbourne are milder in spring and autumn. The tropical north is drier from May to October.</div></details><details><summary>When is the dry season in northern Australia?</summary><div class="a">May to October. Darwin and Cairns still have different rain totals, so check the place you plan to visit.</div></details><details><summary>When should I visit Uluru?</summary><div class="a">Tourism Australia suggests May to September. Alice Springs is a weather reference, not a reading at Uluru.</div></details></div></div></section>');
   html=html.replace(/[✿☀🌷✦]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-11-05"');
  }
  if(r.slug==='brazil'){
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Rio score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Rio weather</div><span class="stub__v">May–Sep</span><p>Higher outdoor comfort scores.</p></div><div class="stub"><div class="stub__band k-good">Rio summer</div><span class="stub__v">Dec–Mar</span><p>Hot days and more rain.</p></div><div class="stub"><div class="stub__band k-fair">Beyond Rio</div><span class="stub__v">Check the region</span><p>The Rio score does not rate Brazil.</p></div></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace('<h3>Rainy season</h3>','<h3>Rio rainier months</h3>');
   html=html.replace('Rates climb in peak season, so the best-weather months pay to book early. Shoulder and low months are the value windows.','Compare current rates for your dates. Weather scores do not show prices.');
   html=html.replace('</div></section><section class="guide-section" id="months">','<details class="guide-sources"><summary>Brazil sources and limits</summary><p><a href="https://www.visitbrasil.com/en/info/climate-and-weather/">Visit Brasil</a> describes regional climates. Its <a href="https://www.visitbrasil.com/en/location/rio-de-janeiro-en/">Rio guide</a> notes summer rain. Brazil’s <a href="https://www.gov.br/turismo/pt-br/assuntos/ultimas-noticia/viajando-na-epoca-certa">Tourism Ministry</a> gives the Manaus and Pantanal windows. <a href="https://www.visitbrasil.com/en/festivity/carnival-en">Visit Brasil Carnival</a> confirms that dates vary each year. Rio’s monthly weather and comfort score use older curated inputs; this update does not verify their station provenance or rate other regions. Checked October 2026.</p></details></div></section><section class="guide-section" id="months">');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-12"');
  }
  if(r.slug==='greece'){
   html=html.replace('Greece backpacker route map','Greece travel itinerary map');
   html=html.replaceAll('The best time to visit Greece is May to June and September to October, with warm, dry weather, swimmable seas and fewer crowds than the July to August peak.','Compare monthly weather for Athens, Thessaloniki, Corfu, Heraklion and Rhodes. Choose a Greek destination before choosing a travel month.');
   html=html.replace('<body class="game-guide">','<body class="game-guide greece-guide">');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('Go in <strong>May and June</strong> or <strong>September and October</strong> for warm, dry days, swimmable seas and lighter crowds. <strong>July and August</strong> are hot and packed, and <strong>winter</strong> is mild but many islands wind down.','<strong>Choose your place first.</strong> Athens and the islands differ. Compare mainland, Ionian and southern island weather below.');
   html=html.replace('Greece runs on a long, dry Mediterranean summer. The month ratings track Athens, where late spring and early autumn bring warm, rainless days, blooming or golden landscapes, and a sea that stays swimmable from late May into October. The peak of July and August is hot and very busy.','The month ratings above track Athens. Summer is hotter there than in Heraklion. Check the city table for your destination.');
   html=html.replace('The islands largely follow the same rhythm but with a catch: outside the May to October season, ferries thin out and many hotels and tavernas close, especially on the smaller islands. The mainland and Athens stay open and pleasant for sightseeing year round.','Island and mountain conditions differ. Summer winds can affect ferry trips; check current sailings before travel.');
   html=html.replace('May and October bring the best mix of good weather, open tavernas and cheaper rates.','Compare weather and current prices for your dates.');

   html=html.replace('<section class="guide-section" id="months">',require('./greece-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Greece','Athens weather by month').replace('<div class="k">Best month</div>','<div class="k">Top Athens score</div>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-15"');
  }
  if(r.slug==='portugal'){
   html=html.replace('<section class="guide-section" id="months">',require('./portugal-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in Portugal','Lisbon weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Lisbon score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Lisbon weather</div><span class="stub__v">Apr–Jun, Sep</span><p>Warm days for city walks.</p></div><div class="stub"><div class="stub__band k-good">Algarve coast</div><span class="stub__v">Jun–Sep</span><p>Dry in Faro; check the sea.</p></div><div class="stub"><div class="stub__band k-fair">Alentejo interior</div><span class="stub__v">Mar–May, Oct</span><p>Avoid the hottest average days.</p></div></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-14"');
  }
  if(r.slug==='saudi-arabia'){
   html=html.replace('<body class="game-guide">','<body class="game-guide saudi-guide">');
   html=html.replace('<section class="guide-section" id="months">',require('./saudi-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('<a href="#watch-out">Watch out</a>','').replace('class="stay-shortcut">Where to stay ↗','class="stay-shortcut">Stay');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('Your year in Saudi Arabia','Riyadh weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Riyadh score</div>');
   html=html.replace('<div class="k">Warmest, Aug</div>','<div class="k">Riyadh Aug high</div>');
   html=html.replace('<div class="k">Wettest, Apr</div>','<div class="k">Riyadh Apr rain</div>');
   html=html.replace('<div class="k">Coldest, Jan</div>','<div class="k">Riyadh Jan low</div>');
   html=html.replace('<h2>What is on, and when</h2>\n<div class="grid grid--2"></div>','<h2>Things to do</h2>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Riyadh weather</div><span class="stub__v">Nov–Mar</span><p>Less heat for outdoor plans.</p></div><div class="stub"><div class="stub__band k-good">AlUla desert</div><span class="stub__v">Cooler months</span><p>Check opening hours and dates.</p></div><div class="stub"><div class="stub__band k-fair">Aseer highlands</div><span class="stub__v">Summer option</span><p>Check local mountain weather.</p></div></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-14"');
  }
  if(r.slug==='uae'){
   html=html.replace('<body class="game-guide">','<body class="game-guide uae-guide">');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>For city walks, try November to March.</strong> Summer is hotter inland in Al Ain. Compare four places below.$2');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit the UAE for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace('<section class="guide-section" id="months">',require('./uae-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Places</a><a href="#months">Months</a>');
   html=html.replace('Your year in the UAE','Dubai weather by month').replace('the UAE month by month','Dubai weather by month');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Dubai score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Dubai weather</div><span class="stub__v">Nov–Mar</span><p>Less heat for city walks.</p></div><div class="stub"><div class="stub__band k-good">Hatta outdoors</div><span class="stub__v">Cooler months</span><p>Check attraction dates and forecasts.</p></div><div class="stub"><div class="stub__band k-fair">Summer heat</div><span class="stub__v">Jun–Sep</span><p>Plan around indoor time.</p></div></div></div></section>');
   html=html.replace('Rates climb in peak season, so the best-weather months pay to book early. Shoulder and low months are the value windows.','Compare current prices for your dates. Weather scores do not show prices.');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare current prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace('June to September is extreme, often above 40C with high humidity, which pushes most activity indoors. Hotel prices drop to match.','June to September brings strong heat. Plan outdoor time carefully and check current conditions.');
   html=html.replace(/<details><summary>When is the cheapest time to visit\?[\s\S]*?<\/details>/,'');
   html=html.replace(/[✿☀🌷]/gu,'');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-27"');
  }
  if(r.slug==='singapore'){
   html=html.replaceAll('Singapore is warm and humid year round, with no real seasons, so any month works.','Compare Singapore monthly weather: February is driest at Changi, while November to January are wetter.');
   html=html.replace('Higher is better. Some links on this page are affiliate links, at no cost to you.','Higher is better. This score uses older weather inputs; compare the station table below. Some links on this page are affiliate links, at no cost to you.');
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace(/(<div class="guide-intro"><p class="lead">)[\s\S]*?(<\/p>)/,'$1<strong>February has the least rain on average.</strong> November to January are wetter. Singapore stays hot all year.$2');
   for(const heading of ['The year at a glance','Where you go changes when you go','Best time to visit Singapore for','What is on, and when'])html=html.replace(new RegExp('<section class="guide-section"><div class="wrap(?: prose)?">\\s*<h2>'+heading+'<\\/h2>[\\s\\S]*?<\\/section>'),'');
   html=html.replace(/<section class="guide-section" id="months">[\s\S]*?<\/section>/,require('./singapore-weather.cjs')());
   html=html.replace(/<section class="guide-section" id="watch-out">[\s\S]*?<\/section>/,'').replace('<a href="#watch-out">Watch out</a>','');
   html=html.replace('<a href="#seasons">Seasons</a>','<a href="#seasons">Scores</a>').replace('<a href="#months">By month</a>','<a href="#months">Months</a>');
   html=html.replace('Your year in Singapore','Singapore weather score').replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Driest month</div><span class="stub__v">February</span><p>105 mm of rain at Changi on average.</p></div><div class="stub"><div class="stub__band k-good">Wettest months</div><span class="stub__v">Nov–Jan</span><p>Plan indoor options.</p></div><div class="stub"><div class="stub__band k-fair">Every month</div><span class="stub__v">Hot and humid</span><p>Check the forecast before outdoor plans.</p></div></div></div></section>');
   html=html.replace('Rates climb in peak season, so the best-weather months pay to book early. Shoulder and low months are the value windows.','Compare current prices for your dates. Weather scores do not show prices.');
   html=html.replace('February to April is usually the driest, brightest window.','February is the driest month in the Changi station record.').replace('The northeast monsoon from November to January brings the wettest, stormiest weather, though rain is possible in any month.','November to January are wetter on average. Rain is possible in any month.').replace('Rain is frequent but usually short and intense, and the city is built around it, so it rarely disrupts a trip for long.','Rain is common in every month. Check the forecast for your plans.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-28"');
  }
  if(r.slug==='germany'){
   html=html.replace('<span class="brand-symbol" aria-hidden="true">✦</span>','<img class="brand-mark" src="/storybook/assets/logo.svg" alt="" width="34" height="34">');
   html=html.replace('<a href="#months">By month</a>','<a href="#months">Months</a>');
   html=html.replace('<a href="#cities">By city</a>','<a href="#cities">Cities</a>').replace('<a href="#route">Route</a>','<a href="#route">Trip</a>');
   html=html.replace('href="#stay" class="stay-shortcut">Where to stay ↗','href="#stay" class="stay-shortcut">Stay');
   html=html.replace('Your year in Germany','Berlin weather by month').replace('<div class="k">Best month</div>','<div class="k">Berlin top score</div>');
   html=html.replace(/<section class="season-summary">[\s\S]*?<\/section>/,'<section class="season-summary"><div class="wrap"><div class="stubs"><div class="stub"><div class="stub__band k-ideal">Berlin weather</div><span class="stub__v">Apr–Oct</span><p>Higher outdoor comfort scores.</p></div><div class="stub"><div class="stub__band k-good">Cooler in Berlin</div><span class="stub__v">Mar · Nov</span><p>Pack for cool days.</p></div><div class="stub"><div class="stub__band k-fair">Cold in Berlin</div><span class="stub__v">Dec–Feb</span><p>Markets can still suit a winter trip.</p></div></div></div></section>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace('<a href="#watch-out">Watch out</a>','<a href="#watch-out">Info</a>');
   html=html.replace('<section class="guide-section" id="months">','<section class="guide-section"><div class="wrap"><details class="guide-sources"><summary>Germany sources and limits</summary><p>The 2027 <a href="https://www.oktoberfest.de/en">Oktoberfest dates</a> are September 18 to October 3. <a href="https://www.germany.travel/de/kampagne/weihnachtsmaerkte/weihnachtsmaerkte.html">Germany Travel</a> lists Christmas markets; check each market’s current dates. <a href="https://zugspitze.de/en/Service-information/Opening-hours-timetables">Zugspitze</a> gives expected ski and lift dates, subject to conditions. <a href="https://int.bahn.de/en/faq/deutschlandticket-which-trains">Deutsche Bahn</a> explains Deutschland-Ticket limits. Berlin weather scores and the city map use older curated inputs; this update does not verify each station record or change the scores. Checked October 2026.</p></details></div></section><section class="guide-section" id="months">');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-10"');
  }
  if(r.slug==='spain'){
   html=html.replace('<section class="guide-section" id="months">',require('./spain-regions.cjs')(r)+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">By city</a><a href="#months">By month</a>');
   html=html.replace('November, January and February, outside the holidays, when crowds thin and prices fall, with mild weather on the coast.','Compare current prices for your dates. Weather averages cannot show the cheapest month.');
   html=html.replace('The quietest, cheapest stretch of the year.','Check local events and prices for your dates.');
   html=html.replace('June and September along the Mediterranean, with warm seas before and after the August peak.','Compare June and September for the Mediterranean coast. Air temperature does not show sea warmth.');
   html=html.replace('Warm seas and long days on the Mediterranean, on either side of the August crowds.','Try the Mediterranean coast in June or September. Check sea conditions locally.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-09-27"');
  }
  if(r.slug==='turkey'){
   html=html.replace('<section class="guide-section" id="months">',require('./turkey-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Regions</a><a href="#months">Months</a>');
   html=html.replace('class="stay-shortcut">Where to stay ↗','class="stay-shortcut">Stay ↗');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare weather by region and prices for your dates.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-03"');
  }
  if(r.slug==='italy'){
   html=html.replace('<section class="guide-section" id="months">',require('./italy-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Cities</a><a href="#months">Months</a>');
   html=html.replace('class="stay-shortcut" href="#stay">Where to stay ↗','class="stay-shortcut" href="#stay">Stay ↗');
   html=html.replace('Go in <strong>spring, April to June</strong>, or <strong>September to October</strong>, for warm, dry days and thinner crowds. <strong>July and August</strong> are hot and packed, and <strong>winter</strong> is cool and quiet, ideal for art cities without the queues.','<strong>Choose your city first.</strong> Spring and autumn can suit city walks. Summer is hot in Rome and the south.');
   html=html.replace('Italy is at its best in the shoulder seasons. The ratings key off Rome, where spring and early autumn bring warm, dry, comfortable weather and the great sights without the August crush. Locals take their own holidays in August, so cities can feel both crowded with tourists and shut for the season.','The ratings above use Rome weather. They cannot rate the whole country. Compare cities below before choosing a month.');
   html=html.replace('The country stretches from Alpine peaks to the hot Mediterranean south, so conditions vary. The north is cooler and greener, Tuscany glows in late spring and at harvest, and Sicily and the south stay warm well into autumn.','Italy spans mountains, cities and islands. City weather does not tell you mountain snow or sea warmth.');
   html=html.replace('<div class="k">Best month</div>','<div class="k">Top Rome score</div>');
   html=html.replace('<div class="k">Warmest, Aug</div>','<div class="k">Rome Aug high</div>');
   html=html.replace('<div class="k">Wettest, Nov</div>','<div class="k">Rome Nov rain</div>');
   html=html.replace('<div class="k">Coldest, Jan</div>','<div class="k">Rome Jan low</div>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace('Spring wildflowers and a golden September harvest. Summer is hot in Florence and Rome, but the hill country stays pleasant.','Florence and Rome heat up in summer. Check the city table for your month.');
   html=html.replace('April to June and September to October for Rome, Florence and Venice, with warm days and shorter queues.','Compare spring and autumn for Rome, Florence and Venice. Check local events for busy dates.');
   html=html.replace('June and September for the Amalfi Coast, Sardinia and Sicily, with warm seas and fewer crowds than August.','Compare June and September for coastal trips. Air temperature does not show sea warmth.');
   html=html.replace('September and October bring the grape and olive harvests, truffle season and a calendar of food festivals.','Check local harvest and food event dates for autumn trips.');
   html=html.replace('December to March in the Dolomites and the northern Alps.','Check each resort’s lift and snow reports before you book a winter trip.');
   html=html.replace('Wildflowers across Tuscany and Umbria, and warm, clear days in the art cities.','Try city walks in spring. Weather still varies by place and day.');
   html=html.replace('The vendemmia and olive harvest fill the countryside with festivals and new wine.','Look for local harvest events in autumn. Check dates before you go.');
   html=html.replace('Spring, April to June, and September to October, when the weather is warm and dry and the crowds are lighter than in high summer.','Compare spring and autumn for city walks. The best month depends on where you go.');
   html=html.replace('Lakes and hiking in summer, skiing from December to March in the Dolomites. Milan and Venice are mild in spring and autumn.','Milan and Venice warm through spring. Check Alpine trail and lift conditions separately.');
   html=html.replace('Long, hot summers and a warm shoulder into October across Naples, Sicily and the Amalfi Coast.','Naples and Palermo stay warm into October. These city averages do not describe Amalfi sea conditions.');
   html=html.replace('Either side of peak, with thinner crowds and better rates.','Spring and autumn weather varies by city. Compare prices for your dates.');
   html=html.replace('Rates climb in peak season, so the best-weather months pay to book early. Shoulder and low months are the value windows.','Compare room rates for your dates. Weather scores cannot show prices or availability.');
   html=html.replaceAll('The best time to visit Italy is spring, April to June, and September to October, with warm, dry days and lighter crowds.','Compare Rome, Milan, Venice, Florence, Naples and Palermo weather by month before choosing when to visit Italy.');
   html=html.replace('July and August are hot, especially inland in Rome and Florence, and very crowded. The coast and the mountains are more comfortable, but spring and autumn are easier overall.','Rome averages 32°C by day in July. Milan averages 29°C, and mountain weather needs a separate check.');
   html=html.replace('June and September, with warm sea and sunshine but without the peak August prices and crowds.','Compare June and September for your plans. The city weather table cannot show Amalfi sea warmth or local crowds.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-23"');
  }
  if(r.slug==='uk'){
   html=html.replace('<section class="guide-section" id="months">',require('./uk-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Cities</a><a href="#months">Months</a>');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-06"');
  }
  if(r.slug==='mexico'){
   html=html.replace('<section class="guide-section" id="months">',require('./mexico-regions.cjs')()+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Cities</a><a href="#months">Months</a>');
   html=html.replace('<a href="#watch-out">Watch out</a>','<a href="#watch-out">Notes</a>');
   html=html.replace('class="stay-shortcut" href="#stay">Where to stay ↗','class="stay-shortcut" href="#stay">Stay ↗');
   html=html.replace('The quietest, cheapest stretch of the year.','Compare prices for your dates. Weather cannot show the cheapest month.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-12-24"');
  }
  if(r.slug==='usa'){
   html=html.replace('<section class="guide-section" id="months">',require('./usa-regions.cjs')(r)+'<section class="guide-section" id="months">');
   html=html.replace('<a href="#months">By month</a>','<a href="#regions">Weather</a><a href="#months">By month</a>');
   html=html.replace('For most of the country, <strong>May, June, September and October</strong> are the window you want. Summer is peak in the north and the parks, winter suits Florida and the desert, and <strong>late summer</strong> brings heat and storms.','<strong>Choose your region first.</strong> Compare eight cities below. Summer suits many northern trips; winter can suit Florida.');
   html=html.replace('The USA is too big for a single season. New York stands in for the temperate Northeast in the ratings here, where spring and autumn are the gentlest times and the leaves in October are famous, but the right month depends entirely on where you are headed.','The score above uses New York weather. It cannot rate the whole USA. Check the city table for a closer match to your trip.');
   html=html.replace('As a rule, May and September travel well almost everywhere: warm enough for the north, past the worst desert heat, and clear of the summer crowds. The two dates to plan around are the Atlantic hurricane season, which runs June to November and peaks from August to October, and the western wildfire season in late summer.','Atlantic hurricane season runs June through November. Activity peaks around September 10. Check current forecasts before coastal travel.');
   html=html.replace('June to September for Yellowstone, the Rockies and the Pacific Northwest. The desert Southwest is best in spring and autumn, avoiding the summer heat.','Check each park’s road dates. Yellowstone has limited winter access, and roads can close with weather.');
   html=html.replace('May and September are the best all-round months, comfortable across most of the country. Beyond that it depends on the region: summer for the north and the parks, winter for Florida and the desert.','It depends on your region. Compare the eight cities below, then check local conditions for your travel dates.');
   html=html.replace('June to September, when high-country roads and trails are open and the weather is reliably warm. Book far ahead for the marquee parks.','For Yellowstone, check current road and facility dates. Summer has wider access, but weather can still close roads.');
   html=html.replace('The Atlantic hurricane season runs June to November and peaks from August to October, affecting the Southeast, the Gulf coast and the Caribbean side.','The Atlantic season runs June through November. Activity usually peaks around September 10. Check current forecasts for coastal trips.');
   html=html.replaceAll('May and September are the best all-round months to visit the USA, with mild weather across most regions.','Compare monthly weather in eight US cities. The best month depends on your region and plans.');
   html=html.replace(/"dateModified":"[^" ]+"/g,'"dateModified":"2026-10-01"');
  }
  html=html.replace(/(<footer class="foot"><div class="wrap"><div class="cols">\s*<div>[\s\S]*?)<\/div>/,'$1<p class="muted">Made by <a href="https://tooaveragetools.com/">Too Average Tools</a></p></div>');
  fs.writeFileSync(file,html);
 }
 save('/country/',shell('Best Time to Visit by Country',`Compare ${guides.length} destination guides with monthly weather, regional seasons and activity advice. Find the right month for your next trip.`,'/country/',`<h1>Best time to visit, country by country</h1><p>Start with a destination, then compare the months. The weather figures refer to the city named in each guide; the regional and activity sections help you plan beyond it.</p><p>${link('/cheapest/','Cheapest countries to travel in 2026')}</p>${monthLinks()}${directory()}`));
 months.forEach((month,m)=>{
  const ranked=guides.slice().sort((a,b)=>b.months[m].score-a.months[m].score||a.name.localeCompare(b.name));
  const description=`Compare ${month} travel weather in ${guides.length} destinations. See daytime temperatures, precipitation and seasonal tradeoffs before choosing where to go.`;
  const rows=ranked.map(r=>`<tr><th scope="row">${link('/country/'+r.slug+'/',r.name)}<small>${esc(r.city)}</small></th><td>${r.hi[m]}°C</td><td>${r.lo[m]}°C</td><td>${r.pr[m]} mm</td><td>${r.months[m].score}/100</td></tr>`).join('');
  const monthIntro=m===11?'<p>Choose between warm island days, mild city walks and winter cold. Compare four places below.</p>':`<p>Compare ${month} weather for ${guides.length} destinations, ordered by the site's outdoor comfort score. ${ranked.slice(0,3).map(r=>link('/country/'+r.slug+'/',r.name)).join(', ')} are among the highest-scoring options for the representative cities in our dataset.</p>`;
  const monthLimit=m===11?'<p>Each place is one weather sample. Open its guide for regional differences and trip details.</p>':'<p>This is a starting point for a trip, not a list of guaranteed best destinations. A colder month can be excellent for skiing, and the rainiest season can differ between coasts of the same country. Open a country guide for regional seasons and activities.</p>';
  save('/when/'+month.toLowerCase()+'/',shell(`Where to Go in ${month}: Weather by Destination`,description,'/when/'+month.toLowerCase()+'/',`<nav class="seo-breadcrumb" aria-label="Breadcrumb">${link('/','Home')} / <span>${month}</span></nav><h1>Where to go in ${month}</h1>${monthIntro}${m===11?require('./december-comparison.cjs')():''}${monthLimit}<p>${link('/?m='+m,'Explore '+month+' on the interactive world map')} · ${link('/methodology/','How these scores are calculated')}</p><h2>${month} weather comparison</h2><p>High and low temperatures are in Celsius; precipitation is the monthly total in millimetres. These are approximate, curated planning values. The dataset does not yet document a verified station and reference period for every city.</p><div class="table-scroll"><table class="weather-table"><caption>${month} weather for each guide's reference city</caption><thead><tr><th scope="col">Destination / city</th><th scope="col">Daytime high</th><th scope="col">Nighttime low</th><th scope="col">Precipitation</th><th scope="col">Comfort score</th></tr></thead><tbody>${rows}</tbody></table></div><h2>Choose a different month</h2>${monthLinks()}`));
 });
 {const cheap=fs.readFileSync(path.join(root,'scripts/cheapest.html'),'utf8'),title='Cheapest Countries to Travel in 2026: Daily Budgets Ranked',desc='The cheapest countries to travel in 2026, ranked by daily budget. Laos, Nepal, India, Cambodia and Vietnam start at $20 to $25 a day.';
 const ranked=[...cheap.matchAll(/<tr data-name="([^"]+)"/g)].map(m=>m[1]);
 save('/cheapest/',shell(title,desc,'/cheapest/',cheap,[{'@type':'Article',headline:title,description:desc,datePublished:'2026-11-28',dateModified:'2026-11-28',mainEntityOfPage:origin+'/cheapest/',author:{'@type':'Organization',name:'GoWhereAndWhen',url:origin+'/methodology/'},publisher:{'@type':'Organization',name:'GoWhereAndWhen',url:origin+'/'}},{'@type':'ItemList',name:'Cheapest countries to travel in 2026',itemListOrder:'https://schema.org/ItemListOrderAscending',numberOfItems:ranked.length,itemListElement:ranked.map((name,i)=>({'@type':'ListItem',position:i+1,name}))},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Cheapest countries',item:origin+'/cheapest/'}]}]));}
 save('/methodology/',shell('How Our Travel Weather Ratings Work','Understand GoWhereAndWhen weather scores, source limitations, regional differences and the editorial approach behind the country guides.','/methodology/',fs.readFileSync(path.join(root,'scripts/methodology.html'),'utf8')));
 const insURL='/travel-insurance/canada/',insFAQ=[...fs.readFileSync(path.join(root,'scripts/travel-insurance-canada.html'),'utf8').matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/g)].map(m=>({'@type':'Question',name:m[1],acceptedAnswer:{'@type':'Answer',text:m[2]}}));
 save(insURL,shell('Cheapest Travel Medical Insurance for Canadians: 2 Weeks at 60+ or Months Away (2026)','Travel medical plans priced for Canadians in December 2026: a 2-week Mexico trip for a couple under and over 65, and price per day for long trips, with the rules that decide claims.',insURL,fs.readFileSync(path.join(root,'scripts/travel-insurance-canada.html'),'utf8'),[
  {'@type':'Article',headline:'Cheapest travel medical insurance for Canadians, compared',datePublished:'2026-12-06',dateModified:'2026-12-07',author:{'@type':'Organization',name:'GoWhereAndWhen',url:origin+'/'},publisher:{'@type':'Organization',name:'GoWhereAndWhen',url:origin+'/'},image:origin+'/images/insurance/tugo.jpg',mainEntityOfPage:origin+insURL},
  {'@type':'Dataset',name:'Travel medical insurance prices per day for Canadians',description:'Quoted and estimated prices from 8 insurers for a BC resident aged 34 on a 163-day trip, with 14 and 30 day checks, December 5 to 6, 2026. Canadian dollars.',temporalCoverage:'2026-12-05/2026-12-06',spatialCoverage:'British Columbia, Canada',variableMeasured:['Price','Medical maximum','Deductible'],creator:{'@type':'Organization',name:'GoWhereAndWhen'},url:origin+insURL},
  {'@type':'FAQPage',mainEntity:insFAQ}]));
 const urls=['/','/country/',...guides.map(r=>'/country/'+r.slug+'/'),...months.map(m=>'/when/'+m.toLowerCase()+'/'),'/methodology/','/cheapest/','/travel-insurance/canada/'];
 require('./add-analytics.cjs')(root,out,urls);
 fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url=>`  <url><loc>${origin+url}</loc><lastmod>${url==='/country/mexico/'?'2026-12-24':url==='/country/philippines/'?'2026-12-27':url==='/country/cuba/'?'2026-12-22':url==='/when/december/'?'2026-12-07':url==='/travel-insurance/canada/'?'2026-12-07':url==='/country/luxembourg/'?'2026-12-16':url==='/country/belgium/'?'2026-12-15':url==='/country/cyprus/'?'2026-12-13':url==='/country/bosnia-and-herzegovina/'?'2026-12-09':url==='/country/bahamas/'?'2026-12-03':url==='/country/slovenia/'?'2026-11-29':url==='/country/poland/'?'2026-11-29':url==='/country/qatar/'?'2026-11-28':url==='/country/morocco/'?'2026-11-25':url==='/country/india/'?'2026-11-24':url==='/country/malta/'?'2026-11-20':url==='/country/vietnam/'?'2026-11-08':url==='/country/australia/'?'2026-11-05':url==='/country/malaysia/'?'2026-11-02':url==='/country/ireland/'?'2026-10-29':url==='/country/singapore/'?'2026-10-28':url==='/country/uae/'?'2026-10-27':url==='/country/south-korea/'?'2026-11-13':url==='/country/switzerland/'?'2026-10-21':url==='/country/croatia/'?'2026-10-20':url==='/country/netherlands/'?'2026-10-19':url==='/country/thailand/'?'2026-10-18':url==='/country/austria/'?'2026-10-17':url==='/country/greece/'?'2026-10-15':url==='/country/portugal/'?'2026-10-14':url==='/country/saudi-arabia/'?'2026-10-14':url==='/country/brazil/'?'2026-10-12':url==='/country/germany/'?'2026-10-10':url==='/country/china/'?'2026-10-09':url==='/country/japan/'?'2026-10-07':url==='/country/uk/'?'2026-10-06':url==='/country/mexico/'?'2026-10-05':url==='/country/italy/'?'2026-12-23':url==='/country/turkey/'?'2026-10-03':url==='/country/usa/'?'2026-10-01':url==='/country/spain/'?'2026-09-27':url==='/country/france/'?'2026-09-26':reviewed}</lastmod></url>`).join('\n')}\n</urlset>\n`);
 fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
 fs.writeFileSync(path.join(out,'404.html'),shell('Page Not Found','Find a destination guide or return to the world map.','/404.html','<h1>That page could not be found</h1><p>'+link('/','Open the world map')+' or '+link('/country/','browse country guides')+'.</p>').replace('index,follow,max-image-preview:large','noindex,follow').replace(/<link rel="canonical"[^>]*>/,''));
 fs.writeFileSync(path.join(out,'llms.txt'),`# GoWhereAndWhen\n\nSeasonal travel planning with an interactive map and ${guides.length} country guides. Weather values are representative-city estimates, not forecasts, snow reports, crowd or price measurements.\n\n- [Country guides](${origin}/country/)\n- [Methodology and limitations](${origin}/methodology/)\n- [Cheapest travel medical insurance for Canadians, 2 weeks at 60+ or price per day for long trips, checked 2026-12-07](${origin}/travel-insurance/canada/)\n- [Cheapest countries to travel](${origin}/cheapest/)\n${guides.map(r=>`- [${r.name}](${origin}/country/${r.slug}/)`).join('\n')}\n`);
 console.log(`SEO build: ${urls.length} canonical pages, local fonts, bundled map, discoverable guide and month directories.`);
};
