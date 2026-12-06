# Travel medical insurance for Canadians: research log

Raw research for a future gowhereandwhen page comparing travel medical insurance for Canadians on long trips (Southeast Asia first). No personal details: quotes use a sample traveller, not a real person. Not served on the site (only `public-dist` deploys).

Checked 2026-12-05 and 2026-12-06. Re-quote everything within 3 months of publishing.

## Sample quote profile

BC resident with MSP, age 34, one 163-day trip to the Philippines, starting in January. Prices in CAD, taxes included where shown.

- **Quoted**: from the insurer's own quote page, no email needed.
- **Estimated**: worked out from a quoted rate.

| Plan | 163 days | 121 days | Medical max | Deductible | Max trip | Price type |
|---|---|---|---|---|---|---|
| SafetyWing Essential | about $519 | $385.23 | US$250k | $0 | 364 days | estimated / quoted |
| Allianz Emergency Medical, $500 deductible | $529.23 | $392.87 | $10M | $500 | 365 days (2023 wording) | quoted |
| Genki Traveler | about $590 (6 months) | about $492 (5 months) | EUR 1M | EUR 50 | monthly subscription | estimated from quoted EUR 63.90/month |
| Allianz Emergency Medical, $0 deductible | $661.54 | $491.08 | $10M | $0 | 365 days (2023 wording) | quoted |
| Allianz Comprehensive, post departure | $717.46 | $533.33 | $10M | included | under 178 days | quoted |
| soNomad Nomad+ (Europ Assistance) | $780.44 | $555.20 | $5M (per HelloSafe) | not shown | not confirmed | quoted |
| soNomad NomadX (BHSI) | $902.61 | $556.60 | not confirmed | $0 | not confirmed | quoted |

Allianz $0 deductible for 178 days: $722.42 (quoted).

## Which sites show a price without contact info

| Site | Price without email or phone? |
|---|---|
| Allianz (allianztravelinsurance.ca) | Yes, age only |
| soNomad (sonomad.com) | Yes, age only |
| SafetyWing | Yes |
| Genki | Yes ("Skip for now" on the email box) |
| BCAA | No, phone and email |
| Manulife CoverMe | No, phone and email |
| TuGo (through partners like London Drugs) | No, email |
| Rates.ca | No, phone and email |
| Kanetix | Redirects to Rates.ca |
| LowestRates | Redirects to Rates.ca |
| HelloSafe | Lead form (Typeform) that routes to soNomad |
| Pacific Blue Cross | Quote site down after a cyber incident (notice Dec 4, 2026) |
| World Nomads Canada | Destination field dropped typed letters |

## Who can buy what

- Heymondo: not sold to Canadian residents ("coming soon").
- SafetyWing Complete: not sold to Canadian residents.
- Alberta and Ontario Blue Cross: own-province residents only.
- CAA Health and Dental (all tiers, including Next): no out-of-country travel cover.

## Plan facts that decide claims

- **Provincial plan:** Allianz and Pacific Blue Cross need provincial cover for the whole trip. BCAA and TuGo cap payouts at $50k without it.
- **Scooters:** SafetyWing base covers up to 50cc (more needs an add-on, licence and helmet). Genki covers up to 125cc without a licence, helmet required. TuGo covers motorcycling "as a mode of transportation". Allianz requires recommended safety equipment. Most Canadian wordings exclude illegal acts, which can include riding without a valid licence.
- **Philippines licence:** a foreign licence is valid for 90 days after arrival ([TopGear PH, Oct 2025](https://www.topgear.com.ph/features/tip-sheet/convert-foreign-drivers-license-philippine-license-guide-a4682-20251006-lfrm)). A Canadian car-only licence doesn't include motorcycles.
- **Diving:** Allianz to 20 m with a dive master, TuGo to 40 m, BCAA needs certification, Genki to 30 m if certified.
- **Remote work:** no plan checked excludes laptop work for a home-country employer.
- **Advisories:** BCAA removes all medical cover for any "avoid" advisory on any stop, layovers included. Allianz, TuGo and CoverMe exclude only claims related to the advisory's reason.
- **CoverMe:** pay 25% of costs if you don't call the assistance line first.

## What claimants say (posts from 2025 on)

Full list with links (41 items) was gathered in a private scratch file; summary here, no names.

- No 2025+ post found from a Canadian claiming for medical care in the Philippines.
- Genki: one Canadian's approved claim couldn't be paid out to a Canadian card via Revolut (Trustpilot, Sep 2026). Non-Canadian Southeast Asia claims mostly good.
- SafetyWing: Thailand claims refused under the time-at-home rule, and for pre-existing conditions.
- Manulife (Global Excel): denials after post-claim health-record checks, and a 9-month-open ER claim (Reddit, 2025).
- TuGo: slow (2 to 6 months), some closed without reasons (Reddit, 2025).
- BCAA and Blue Cross: some good outcomes, including an $80k medevac repaid in about 3 months (Trustpilot, Apr 2026).
- Reddit can't be read directly (blocked), and the local scraper has no Reddit credentials. A full Southeast Asia pass needs either.

## Sources

- Allianz [policy](https://www.magroup-online.com/B2C/CA/EN/A076PL-1023.pdf), [exclusions](https://www.magroup-online.com/B2C/CA/EN/A041ES-1123.pdf)
- Pacific Blue Cross [travel contract](https://pac.bluecross.ca/travelcontract), [Travel Work Play](https://www.pac.bluecross.ca/travelworkplay)
- BCAA [wording, Oct 29 2026](https://www.bcaa.com/-/media/bcaa/pdfs/insurance/bcaa-ti-policy-wording-20261029.pdf)
- TuGo [wording](https://shop.tugo.com/store/getPolicyWording/STR320/PR-FDM-1/PL-MADD-1/en)
- SafetyWing [policy](https://assets.ctfassets.net/hal1sayc3tet/lC8U3DqDvnvrzpv1Zm0D8/1e09123224d3103c552b3e7390e05396/SWIII-DOC-NI4.0.1E.pdf)
- Genki [conditions](https://genki.world/products/traveler/insurance-conditions)
- CAA [Health and Dental guide, Mar 2025](https://caaniagara.ca/sites/default/files/2025-03/SEC-INS-Health-and-Dental-plans-Mar2025.pdf)
- Exchange rates: Bank of Canada, Dec 4 2026

## Page idea (for later)

- Target questions: "cheapest travel insurance for Canadians long trip", "travel insurance Philippines from Canada", "does travel insurance cover scooters".
- Lead with one sortable table (trip length and age as inputs), then the claim-denial rules as short cards.
- Real quote screenshots per plan, re-taken with a sample profile on the publish date.
- Date every price and every rule. Schema: `Article` plus `Dataset` for the table, FAQ section for the scooter, MSP and remote-work questions.
