const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

module.exports=function decemberComparison(){
 const places=[
  {name:'Doha',slug:'qatar',city:require('../climate/qatar-qcaa.json'),choice:'Warm city walks'},
  {name:'Malta (Luqa)',slug:'malta',city:require('../climate/malta-nso.json'),choice:'Cool city walks'},
  {name:'Nassau Airport',slug:'bahamas',city:require('../climate/bahamas-met.json'),choice:'Warm island days'},
  {name:'Ljubljana',slug:'slovenia',city:require('../climate/slovenia-arso.json')[0],choice:'Cold city break'}
 ];
 const source=s=>s.city.source?.url||s.city.url;
 for(const p of places)if(!source(p)||!['hi','lo','pr'].every(k=>Number.isFinite(p.city[k]?.[11])))throw Error('December weather missing for '+p.name);
 return `<section class="december-choices" aria-labelledby="december-choices-title"><h2 id="december-choices-title">Four different December trips</h2><p>Pick a place by the weather you want. These are past averages, not a forecast.</p><p class="disc">Swipe the table to see rain on a phone.</p><div class="table-scroll"><table class="weather-table"><caption>December weather by place</caption><thead><tr><th scope="col">Place</th><th scope="col">Good for</th><th scope="col">High / low</th><th scope="col">Rain</th></tr></thead><tbody>${places.map(p=>`<tr><th scope="row"><a href="/country/${p.slug}/">${esc(p.name)}</a></th><td>${esc(p.choice)}</td><td>${p.city.hi[11].toFixed(1)}°C / ${p.city.lo[11].toFixed(1)}°C</td><td>${p.city.pr[11].toFixed(1)} mm</td></tr>`).join('')}</tbody></table></div><p>Doha has less December rain than Nassau. Malta is cooler; Ljubljana is coldest. Monthly rain does not show which days will be wet.</p><details class="guide-sources"><summary>Sources and limits</summary><p>${places.map(p=>`<a href="${esc(source(p))}">${esc(p.name)} weather data</a>`).join(' · ')}. Each place is one sample, not a countrywide rating. The linked country guides explain their source years and local limits.</p></details></section>`;
};
