// Island transport and length-of-stay facts. Checked against the linked sources in December 2026.
const legs=[
 ['Cebu to Bohol','Ferry','2 hours'],
 ['Bohol to Siquijor','Ferry','2 hours'],
 ['Cebu to Coron','Flight','1.5 hours'],
 ['Coron to El Nido','Ferry','3.5 hours'],
 ['Coron to El Nido','Boat trip','3 days'],
];
const source=(url,label)=>`<a href="${url}" rel="nofollow noopener" target="_blank">${label}</a>`;

module.exports=function philippinesLogistics(){
 const rows=legs.map(([route,how,time])=>`<tr><th scope="row">${route}</th><td>${how}</td><td>${time}</td></tr>`).join('');
 return `<section class="guide-section" id="getting-around"><div class="wrap"><h2>Getting between the islands</h2><div class="table-scroll"><table class="weather-table" aria-label="Travel times between Philippine islands"><thead><tr><th scope="col">Route</th><th scope="col">How</th><th scope="col">Time</th></tr></thead><tbody>${rows}</tbody></table></div><p class="table-note">Times are approximate. The Coron ferry does not run every day. The 3-day boat trip stops at islands on the way.</p><div class="trip-grid"><article><h3>Bad weather</h3><p>Ferries can stop at short notice. Keep a spare day before a flight or a boat trip.</p></article><article><h3>At the pier</h3><p>OceanJet asks you to check in 30 minutes early. Tourist class allows one hand bag, up to 10 kg.</p></article><article><h3>Cash</h3><p>ATMs can be scarce outside larger cities. Take out pesos before you reach a small island.</p></article></div></div></section>`
 +`<section class="guide-section" id="longer-stays"><div class="wrap"><h2>Staying longer than 30 days</h2><div class="trip-grid"><article><h3>Before you fly</h3><p>Many visitors get 30 days without a visa. Register on eTravel, which is free, within 72 hours before arrival. You may be asked for an onward ticket.</p></article><article><h3>Adding 29 days</h3><p>Visa-free visitors can apply for a first extension of 29 days. Apply before your first 30 days end. Stays over 59 days also need local registration.</p></article><article><h3>Where to extend</h3><p>Immigration lists offices in Bohol, Boracay, Cebu, Dumaguete, Puerto Princesa and Siargao. It lists none in El Nido, Coron or Siquijor.</p></article></div><p style="margin-top:24px">Rules depend on your passport. Check with the immigration office before you travel to it.</p><details class="guide-sources"><summary>Sources for transport and stays</summary><p>${[
  source('https://pamasahe.com/routes/cebu-tagbilaran-oceanjet-schedule-fares','Cebu to Bohol ferry'),
  source('https://pamasahe.com/routes/tagbilaran-siquijor-oceanjet-schedule-fares','Bohol to Siquijor ferry'),
  source('https://info.flightmapper.net/route/Cebgo_DG_CEB_USU','Cebu to Coron flights'),
  source('https://philippinestransport.com/el-nido-to-coron/','Coron and El Nido ferry'),
  source('https://www.oceanjet.net/faq','OceanJet: check-in and hand bags'),
  source('https://travel.gc.ca/destinations/philippines','Government of Canada: entry rules, cash, scooters and ferry safety'),
  source('https://www.gov.uk/foreign-travel-advice/philippines/entry-requirements','UK government: entry rules'),
  source('https://www.etravel.gov.ph/frequently-asked-questions','eTravel'),
  source('https://web.archive.org/web/20260714211015/https://immigration.gov.ph/visa-waiver/','Bureau of Immigration: first extension'),
  source('https://web.archive.org/web/20261008051839/https://immigration.gov.ph/contacts/','Bureau of Immigration: offices'),
 ].join(' · ')} · Checked December 2026. Immigration pages are archived copies from July and October 2026.</p></details></div></section>`;
};
