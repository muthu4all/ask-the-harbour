# Industry, buildings, tax matching and AI: research notes

Collected 23 December 2026.

How far to trust each line:

- **[TEXT]** I extracted the document's own text and read the passage.
- **[PAGE]** the page was opened, but through a fetch tool that returns a summary of it. Figures are from the page; check the wording before quoting.
- **[SEARCH ONLY]** seen only in a search engine's summary. Do not print without opening the source.

Indian units: 1 lakh = 100,000; 1 crore = 10 million.

---

## A. Mass balance as an audit tool

### A1. Nuclear material accountancy: the model to copy

Source: IAEA Safeguards Glossary, 2022 Edition. https://www.bnl.gov/ispo/docs/iaea-sgs-glossary.pdf [TEXT]

- **Material balance area (para 5.7):** an area where every transfer in or out can be determined, and the physical inventory can be determined when necessary.
- **Material unaccounted for, MUF (para 5.46):** the difference between book inventory and physical inventory.
- **Equation:** `MUF = (PB + X - Y) - PE`. PB = beginning physical inventory, X = increases, Y = decreases, PE = ending physical inventory.
- **Countable items:** MUF should be zero. Anything else signals a problem, such as an accounting mistake, to be investigated.
- **Bulk material:** a non-zero MUF is *expected*, because of measurement uncertainty and the nature of processing.
- **Sign:** in the IAEA convention a negative MUF is a "gain" of material. (The Wikipedia summary I read states it the other way round; follow the IAEA.)
- **Tolerance (para 9.17):** MUF plus or minus 2 sigma is about 95.45% confidence; plus or minus 3 sigma is 99.73%.
- **Significant quantity (para 3.19, Table 1):** 8 kg plutonium; 25 kg U-235 in high enriched uranium; 75 kg U-235 in low enriched uranium.

Book use: containers, vehicles and meters are "items" (gap must be zero). Fuel, water, grain, effluent and electricity are "bulk" (gap must sit inside a stated tolerance). A gap opens a question; it is not a verdict.

**What a gap looks like in practice**, from https://en.wikipedia.org/wiki/Material_unaccounted_for [PAGE, secondary source]

- Tokai, Japan: plutonium stuck in gloveboxes after 1988; MUF had grown to about 69 kg by 1994.
- Sellafield, UK, 2005: 29.6 kg of plutonium unaccounted for; the government called it an auditing matter with no real loss.
- Tokai, 2003: a reported 206 kg shortfall since operations began, later revised to 59 kg. [SEARCH ONLY: the Japan Times page refused the fetch] https://japantimes.co.jp/news/2003/04/02/national/tokai-plutonium-removal-figures-revised

### A2. Tax and excise: the legal limit of mass balance (important counterweight)

Indian tax officers have used input-output ratios and electricity use to infer hidden production. The tribunal has struck this down when it stands alone.

- **Shree Hari Sponge Pvt Ltd v Commissioner, CESTAT Kolkata, Final Order 75506/2022, decided 31 August 2022** [TEXT] https://www.livelaw.in/pdf_upload/cestat-30-435076.pdf
  - Officers applied an average input-output ratio to a sponge-iron maker and demanded Rs 88,41,519 for 2008-09 and 2009-10.
  - The whole demand was set aside. Clandestine clearance is a serious charge that cannot rest on presumption; the burden is on the Revenue.
  - The order quotes earlier authority, which it says the Allahabad High Court and Supreme Court upheld, that electricity consumption cannot be the only basis for duty.
- **North East Engineering Co. Pvt Ltd v Commissioner, CESTAT Kolkata, Final Order 77797/2025, decided 19 November 2025** [TEXT] https://cestat.gov.in/weborders/file/kolkata/508126
  - Again an input-output calculation; demand set aside.
  - It quotes a ruling that electricity use may *corroborate* but needs substantive evidence: raw-material purchases, stock discrepancies, vehicle entry and exit, weighbridge and gate records, transporter papers, payments.

Book use: that list of corroborating evidence is very close to a specification for a factory twin. The twin's job is to join independent records, not to convict from one ratio.

Not established: I looked for the UK "attenuation charge" on spirits (duty from the drop in wort gravity) but could not open the statute text, and the current HMRC Notice 39 page does not appear to cover it. Leave it out unless checked.

### A3. Hazardous waste: US e-Manifest, and its warning

- **Three-party confirmation:** generator, transporter and receiving facility all sign. For paper, the receiving facility must send the manifest to EPA within 30 days. The system also takes exception, discrepancy and unmanifested-waste reports. EPA generator fact sheet (footer: August 2026) [TEXT] https://www.epa.gov/system/files/documents/2026-04/e-manifest_fact_sheet_generators-april-2026-20260410_0.pdf
- **Scale:** about 2 million shipments a year. Since the 2018 launch through September 2025, about 13.5 million manifests from over 575,000 sites; over $170 million in user fees. EPA FY2027 budget, Tab 12 [TEXT] https://www.epa.gov/system/files/documents/2026-06/tab-12_hazardous-waster-electronic-manifest-system-fund.pdf
- **The warning:** EPA Inspector General, Report 26-E-0047, 11 August 2026 [TEXT] https://www.epa.gov/system/files/documents/2026-08/_epaoig_20260811-26-e-0047_cert_glance.pdf
  - Fewer than 0.5% of manifests each year (2019-2024) were actually electronic. Most were paper, typed in by hand.
  - For 2022-2024, about 40% of roughly 356,000 generator ID numbers were invalid; about half of 1,300 treatment/disposal facility IDs were invalid.
  - 800 manifests stated more than 1,000 tons in a shipment; four approached one million tons. Causes: wrong unit, wrong decimal point.
  - A recommended fix is a simple plausibility check on container capacity.
- **Paper to end:** EPA proposed in March 2026 to end paper manifests 24 months after a final rule. [SEARCH ONLY] https://hklaw.com/en/insights/publications/2026/03/epa-proposes-to-eliminate-paper-hazardous-waste-manifests (EPA's fact sheet does confirm the rule-making has begun.)

Book use: a national digital system still fails if the data enters by hand and nothing checks it against physics.

### A4. Continuous emission monitoring

**United States, 40 CFR Part 75**

- Gas monitors must complete at least one sample-analyse-record cycle every 15 minutes; an hour without enough valid points is invalid and must be substituted. [PAGE] https://www.law.cornell.edu/cfr/text/40/75.10
- **Missing data is made expensive.** The longer or more frequent the gap, the more the substitute value over-states emissions, up to maximum potential. Operators therefore have a reason to keep monitors working. In 2015-2019, 0.6% of operating hours had missing or invalid data. EPA, 16 February 2021 [TEXT] https://www.epa.gov/system/files/documents/2021-06/monitoring-insights-substitute-data.pdf

This is one of the best design ideas in these notes: silence should cost the silent party, not the regulator.

**India** (CEEW study; web portals as of 31 December 2021, data from 2019-2020) [TEXT] https://www.ceew.in/sites/default/files/effectiveness-of-industrial-continuous-emission-monitoring-systems-and-state-ocems-portals-india.pdf

- In 2014 the pollution board directed 17 highly polluting industries to install continuous monitors.
- After a 2017 Supreme Court direction, 1,033 industries got closure or show-cause notices for no monitor or no connection.
- Of 32 state/UT boards needing a portal, only 20 had a public one, and 9 offered historical data.
- The data lacked "legal sanctity": manual sampling stayed the legally approved method, so continuous data could not be used for enforcement.
- Caveat: old data. I did not confirm whether the legal position changed by 2026.

### A5. Documented cheating

- **Volkswagen.** Software sensed an emissions test and switched on full controls only then. About 590,000 US diesel vehicles, model years 2009-2016. 2.0-litre cars emitted up to 40 times the NOx standard; 3.0-litre up to 9 times. EPA notice of violation 18 September 2015; $2.8 billion criminal penalty and $1.5 billion civil resolutions, January 2017. [PAGE] https://www.epa.gov/vw/learn-about-volkswagen-violations
  - The "up to $14.7 billion" 2016 settlement is [SEARCH ONLY]; the Justice Department page came back empty. https://www.justice.gov/opa/pr/volkswagen-spend-147-billion-settle-allegations-cheating-emissions-tests-and-deceiving
- **Old Dutch Mustard Co., New Hampshire: a hidden bypass pipe.** In 2017 the owner had an underground pipe extended to a hilltop behind the plant and a ditch dug to the river. For about six years staff pumped acidic wastewater through it. He gave regulators false documents, *while regulators required continuous monitoring of a nearby stream*. EPA found the pipe discharging in August 2023. Sentenced April 2026: owner 18 months in prison and $250,000; company $1.5 million. [PAGE] https://www.insurancejournal.com/news/east/2026/04/16/865999.htm
- **Southern Water, England.** Record GBP 90 million fine, 9 July 2021. 51 offences, 6,971 unpermitted sewage discharges lasting 61,704 hours, 2010-2015. The court heard it deliberately gave a misleading picture of compliance. [PAGE] https://www.gov.uk/government/news/record-90m-fine-for-southern-water-following-ea-prosecution
  - Manipulated wastewater *sampling* was a separate finding by the regulator Ofwat (2019, GBP 126 million package). The amount is on the gov.uk page; the sampling detail is [SEARCH ONLY].

Book use: a sensor only sees the pipe it is fitted to. A water balance (water bought minus product, evaporation and metered discharge) is what would make an unmetered pipe visible. That is my inference, not a finding in the case.

---

## B. Invoice matching for tax

### B1. India: GST e-way bills and e-invoices

- **Record month:** 156.21 million e-way bills in October 2026, up 23.14% on a year earlier; previous record 141.53 million in September 2026. [PAGE, published 9 November 2026] https://www.ibef.org/news/e-way-bill-generation-hits-record-156-21-million-in-october-rising-23-14-year-on-year
- **Fraud detected is still rising.** Fake input tax credit detected by central GST officers, given to the Rajya Sabha, July 2026: [PAGE] https://indiantelevision.com/mam/gst-fraud-claims-touch-rs-74782-crore-in-fy26-centre-tells-parliament/

| Year | Cases | Rs crore | Arrests |
|---|---|---|---|
| FY24 | 9,190 | 36,373 | 182 |
| FY25 | 15,283 | 58,773 | 178 |
| FY26 | 30,162 | 74,782 | 358 |

  Caveat: this is *detected* fraud. A rise can mean more fraud, better detection, or both.
- **How it beats the paperwork:** circular trading creates invoices and e-way bills with no goods moving. One Chennai North network of more than 95 bogus entities was traced through shared IP addresses on filings. [PAGE, 8 February 2026] https://www.businesstoday.in/india/story/shell-firms-circular-trading-fake-gst-invoice-frauds-continue-despite-safeguards-515130-2026-02-08
- **Threshold:** e-invoicing above Rs 5 crore turnover since 1 August 2023; 30-day reporting limit for Rs 10 crore and above from 1 April 2025. [SEARCH ONLY; check the official notification]

Book use: matching document to document proves the documents agree. It does not prove a truck moved. This is the strongest argument in these notes for linking invoices to physical events.

### B2. Brazil: NF-e

- First NF-e issued September 2006. Rio Grande do Sul's shared service (24 states and federal units including itself) has processed 17.3 billion NF-e, and 147.3 billion authorisations of all document types; over 65 million a day. This is one infrastructure, not the whole country. [PAGE, 21 November 2026] https://estado.rs.gov.br/nota-fiscal-eletronica-gaucha-completa-20-anos-e-servico-eletronico-supera-17-bilhoes-de-documentos-processados
- Goias state, 2003-2014, difference-in-differences: revenue grew more for firms obliged to use NF-e (1% significance). The authors do not quantify the share caused by NF-e, and the fit is low (R-squared 0.0283). Vieira et al., 2019. [PAGE] https://www.scielo.br/j/rap/a/7d8CDXpPYzfgkZx5nSh5XCD/?lang=en
- **Citizens as checkers:** Sao Paulo's Nota Fiscal Paulista rewarded shoppers for asking for receipts. Reported sales rose at least 21% over four years; tax net of rewards rose 9.3%. Naritomi, American Economic Review, 2019. [PAGE, abstract] https://econpapers.repec.org/RePEc:aea:aecrev:v:109:y:2019:i:9:p:3031-72
- Counter-evidence: a study of *service* e-invoices in large municipalities found no rise in revenue per head. [SEARCH ONLY] https://revistas.usp.br/rco/en/article/view/107117

### B3. Italy: e-invoicing and the VAT gap

Source: European Commission staff working document, Mind the Gap 2026, Italy fiche, 27 November 2026 [TEXT] https://data.consilium.europa.eu/doc/document/ST-16481-2026-ADD-15/en/pdf

- VAT compliance gap: around 19% (2019), 14.5% (2022), around 15% or about EUR 25 billion (2023). EU average 9.5% in 2023.
- The Commission credits mandatory e-invoicing *together with* the Superbonus 110 tax incentive and rising card payments. **Do not write that e-invoicing alone cut the gap.**
- Italy's own estimate is higher: 20.3% in 2023, down 2.3 points since 2019.
- EU-wide gap in 2023: about EUR 125 billion, 9.5% of VAT due. [PAGE, 24 November 2026] https://taxation-customs.ec.europa.eu/news/publication-mind-gap-communication-2026-11-24_en

---

## C. Buildings and property records

### C1. Energy savings: mostly simulated, not measured

- UCL and Arup, One Pool Street, London (IBPSA 2025) [TEXT] https://discovery.ucl.ac.uk/10218913/1/DT_IBPSA_2025.pdf
  - Potential savings of 197.9 MWh/year electricity and 27.7 MWh/year heat, **from an EnergyPlus simulation**. All measures combined: 45.8% electricity, 10.1% heating.
  - Running the live data used 6.33 MWh/year.
  - The authors say that, like theirs, the comparable studies they cite do not provide measured savings.
  - They add that data alone is not enough: building engineers must act on it.
- Rule for the book: never quote a "twins save X%" figure without saying simulated or measured.

### C2. EU: building logbook and renovation passport

- Buildings use about 40% of EU energy; 75% of the stock performs poorly; about 1% is renovated for energy each year. [PAGE] https://energy.ec.europa.eu/topics/energy-efficiency/energy-performance-buildings/energy-performance-buildings-directive_en
- Directive (EU) 2024/1275, Article 2(41), defines a digital building logbook as a common repository for all relevant building data. At least 30 logbook initiatives exist, but they are fragmented and not widely adopted. BPIE paper, 2026 [TEXT] https://www.bpie.eu/wp-content/uploads/2026/08/A-framework-for-digital-building-logbooks-Drivers-of-affordable-circular-and-sustainable-built-environment.pdf
- Same paper on cost: about EUR 1,000 per logbook in the first year for a detailed one, but about EUR 1.17 per building where a public body joins databases it already has. Benefit-to-cost ratio 2.1 to 9.4 (a modelled estimate by advocates of logbooks).
- **Delivery is late.** Transposition was due 29 May 2026. All 27 member states got letters of formal notice in July 2026; on 17 December 2026 ten got reasoned opinions: Belgium, Denmark, Germany, Estonia, Greece, Italy, Latvia, Malta, Portugal, Romania. [PAGE] https://www.pv-magazine.com/2026/12/17/eu-warns-member-states-over-transposing-building-energy-rules/
- Article 12 renovation passports: scheme due by 29 May 2026, voluntary for owners unless a state decides otherwise, stored in or accessible through the logbook where one exists. [SEARCH ONLY; EUR-Lex returned an empty page] https://eur-lex.europa.eu/eli/dir/2024/1275

### C3. India: SVAMITVA drone survey

- As told to Parliament on 21 July 2026: surveys complete in over 3.30 lakh villages; about 3.24 crore property cards prepared for nearly 1.97 lakh villages. [PAGE] https://kashmirthunder.in/index.php/2026/07/22/jk-completes-drone-survey-in-4497-villages/
- 2.72 crore cards handed to owners, as of August 2026. [PAGE, secondary] https://www.indiaunfolding.com/en/people/svamitva-property-cards
- So the survey ran ahead of the paperwork: about 60% of surveyed villages have cards prepared, and about 84% of prepared cards have reached owners (my arithmetic).
- **No official assessment has been made of whether property disputes fell.** (Kashmir Thunder, same page.)
- Loans: 10,900+ bank loans worth Rs 1,679 crore against cards, from an IIM Ahmedabad evaluation. Criticisms: cards need state revenue-law backing; often issued in the male head's name; 15-day objection window seen as short. [PAGE] https://www.impriindia.com/insights/svamitva-scheme/
- Official releases exist (PIB PRID 2287265, 2244931) but the PIB site refused automated reading. Open them by hand before printing: https://pib.gov.in/PressReleasePage.aspx?PRID=2287265
- The target differs by source and date (3.44 lakh villages in March 2026; 3.38 lakh notified villages in August 2026). Always give the date.

### C4. India: Bengaluru e-Khata

- About 1.3 million e-Khata records put online on 25 April 2026, "as-is-where-is". [PAGE] https://www.gktoday.in/greater-bengaluru-authority-puts-1-3-million-e-khatas-online/
- November 2026: e-Khatas being sent free by WhatsApp to about 24 lakh owners, each with a unique property ID (ePID). [PAGE] https://egov.eletsonline.com/2026/11/bengaluru-e-khata-whatsapp/
- Sources do not agree on draft versus final numbers. I found no single verified count.

---

## D. EV charging and transformers: why house-level connection data matters

**NREL with Xcel Energy, Colorado, November 2025 (NREL/TP-5400-94231)** [TEXT] https://www.osti.gov/servlets/purl/3011892

One real feeder: 455 single-phase transformers, 1,171 EVs forecast for 2030. Overload means above 160% of nameplate, in the peak load week studied.

| Charging rule | Overloaded transformers | Overload hours |
|---|---|---|
| No EVs (base load) | 3 (0.66%) | 0.75 |
| Uncontrolled | 65 (14.29%) | 115.25 |
| Cheap-rate, everyone starts at once | 73 (16.04%) | 159.50 |
| Cheap-rate, start as late as possible | 24 (5.27%) | 18.50 |
| Cheap-rate, random start | 26 (5.71%) | 22.50 |
| Coordinated per transformer | 3 (0.66%) | 0.75 |

- Coordination removed the extra overloads while fully meeting over 94% of charging sessions.
- **A well-meant cheap-night tariff made things worse than no policy**, because it made everyone start together. An ideal example of rehearsing a rule before issuing it.
- This is a simulation of a forecast, not a measured outcome.
- **The data gap, from the same report:** customer-to-transformer maps and related records had "conflicting and/or missing information". In the four feeder models reported in detail, only 71.7% to 95.6% of premises could be included, and one of ten feeders was dropped for incomplete meter data.

**Fixing the map**

- Sandia, 2021: smart-meter voltage data regrouped meters to transformers with over 99% accuracy, on a test model (1,379 customers, 591 transformers). [PAGE] https://sandia.gov/research/publications/details/identification-and-correction-of-errors-in-pairing-ami-meters-and-transform-2021-04-01
- Oncor Electric with researchers, 2025: over 95% accuracy on more than 8,000 real meters, *with a confidence score for each inferred link*. [PAGE, abstract] https://www.arxiv.org/abs/2508.05791
- I found no trustworthy figure for how often utility records are wrong overall.

**India**

- As of May 2026, about 1.8 million smart transformer meters installed of 5.31 million sanctioned; feeder metering near 90%. Wrong consumer-to-transformer mapping weakens energy accounting. [PAGE] https://powerline.net.in/2026/07/10/smart-metering-progress-growing-role-in-managing-the-complex-electricity-system/
- 7.24 crore smart meters of all kinds as of 30 June 2026. [PAGE] https://www.tndindia.com/indias-smart-meter-population-at-7-24-crore-parliament/

---

## E. AI and digital twins: outlook

### E1. Weather: the proof that a learned simulator can be far cheaper

- **ECMWF AIFS** operational 25 February 2025, alongside the physics model. About 1,000 times less energy per forecast; up to 20% better on some measures. [PAGE] https://www.ecmwf.int/en/about/media-centre/news/2025/ecmwfs-ai-forecasts-become-operational
- **AIFS ensemble** operational 1 July 2025: over 10 times faster, about 1,000 times less energy. But it runs at 31 km against 9 km for the physics ensemble, and starts from physics-based data assimilation. [PAGE] https://www.ecmwf.int/en/about/media-centre/news/2025/ecmwfs-ensemble-ai-forecasts-become-operational
- **AIFS v2** live 12 May 2026, adding wave and snow-cover forecasts. [PAGE] https://www.ecmwf.int/en/about/media-centre/news/2026/ifs-cycle-50r1-aifsv2-live
- **GraphCast** (Google DeepMind, 14 November 2023): a 10-day forecast in under a minute on one TPU v4; better than ECMWF's HRES on over 90% of 1,380 test targets. Trained on four decades of ERA5 data, itself built with physics models. [PAGE] https://deepmind.google/discover/blog/graphcast-ai-model-for-faster-and-more-accurate-global-weather-forecasting

**Correct wording:** "about 1,000 times less *energy* per forecast, by ECMWF's own estimate". Not "1,000 times cheaper" and not "1,000 times faster". The figure leaves out training and is the developer's claim.

**The live dispute about rare events (use both sides)**

- Zhang, Fischer, Zscheischler, Engelke, Science Advances 2026: for *record-breaking* heat, cold and wind, the physics model beat GraphCast, Pangu-Weather and Fuxi, which generally underestimated intensity. [PAGE, 4 May 2026] https://www.kit.edu/kit/english/pi_2026_040_physics-based-weather-models-more-reliable-than-ai-for-extreme-events.php
- Wessel et al., preprint, 14 October 2026: *probabilistic* AI models beat the physics ensemble even on record heat, and earlier criticism came from comparing unlike forecasts. [PAGE, abstract; not peer reviewed as far as I could see] https://arxiv.org/abs/2610.20519

Book use: a learned model is weakest where the past gives least guidance, which is exactly where a government most wants to rehearse. Keep a physics or rule-based model beside it.

### E2. NVIDIA Omniverse and world models

- March 2026: Omniverse blueprints for AI data-centre twins (DSX) and robot-fleet twins (Mega); Cosmos world models used to generate synthetic training data. KION, with Accenture and Siemens, builds warehouse twins to train autonomous forklifts for GXO. [PAGE, vendor blog, 26 March 2026] https://blogs.nvidia.com/blog/gtc-2026-virtual-worlds-physical-ai/
- The article gives no measured results. Treat it as direction, not evidence.

### E3. AI agents driving simulations

- **Xia et al., 22 August 2026** (accepted, IEEE ETFA 2026): AI agents plan experiments, run a pharmaceutical process simulator and report. [TEXT] https://arxiv.org/abs/2608.23622
  - Rated 4.1 out of 5 for correctness; without the simulator the same agents scored below 3, which reviewers regarded as unusable.
  - 94% of simulator calls were appropriate, but the agents made only 64% of the calls that were needed.
  - 76% of the agent's hypotheses were confirmed by the simulator, so about one in four was not.
  - Very small test: two specialists, five scenarios. The authors warn that a poor simulator injects "noise instead of knowledge".
- **Xia, doctoral thesis, Stuttgart, June 2026:** limits include dependence on accurate digital models, computing cost, and the need for human oversight where safety matters. [PAGE, abstract] https://arxiv.org/abs/2606.20761

Book use: the AI should not answer from its own memory; it should run the twin and show the run. The 64% figure also says the twin must report what was *not* checked.

### E4. Adoption surveys and market size: honest caveats

| Source | Who was asked | Finding |
|---|---|---|
| Siemens report 2026 [TEXT] | 400 US asset-software decision-makers, anonymous third-party survey | 35% implemented *or in progress*; 45% plan within five years; 44% name data consistency as a barrier |
| Bitkom, 5 May 2026 [PAGE] | 555 German manufacturers with 100+ staff | 57% say the needed data is missing; 48% cite IT infrastructure; 60% call themselves laggards |

- Siemens: https://www.assetmanagement.siemens.com/sites/default/files/file/2026-07/Digital-Transformation-Report-2026-Siemens.pdf (vendor-sponsored)
- Bitkom: https://silicon-saxony.de/en/bitkom-lack-of-it-infrastructure-and-data-is-slowing-down-the-use-of-digital-twins/
- **Market size estimates disagree badly.** For the same year, 2025: Mordor Intelligence says $36.19 billion, rising to $228.46 billion by 2031 [PAGE] https://www.mordorintelligence.com/industry-reports/digital-twin-market ; MarketsandMarkets says $21.14 billion, rising to $149.81 billion by 2030 [SEARCH ONLY; page refused] https://www.marketsandmarkets.com/ResearchInsight/digital-twin-market-size.asp
- Best line for the book: firms cannot agree on the size of the market *today*, so nobody should lean on a 2030 forecast.

### E5. Closest existing work on accountability (cite it)

- University of Bath, SafeDT project, November 2026: "Who is accountable when a digital twin gets it wrong?" Calls for minimum data requirements, safeguards, and a named person in charge. [PAGE] https://www.bath.ac.uk/publications/who-is-accountable-when-a-digital-twin-gets-it-wrong/
- "Skeptical Intelligence" preprint, May 2026, on accountability for twins in critical infrastructure. [SEARCH ONLY] https://www.preprints.org/manuscript/202605.2031

---

## F. Name check (23 December 2026)

**"Answerable Twin" / "Answerable Twins": no existing use found.**

- Three web searches (one extended) for the exact phrases and close variants: no product, paper or framework.
- Open Library: no matching title. Crossref title search: first five results unrelated. GitHub repository search: 0.
- answerabletwin.com, answerabletwins.com and answerabletwin.org did not resolve. That suggests, but does not prove, they are unregistered.
- Likely confusion: many products sell AI "digital twins" of a *person* that answer questions for them (Mindola, Twin1, Timeless and others). "Answerable" could be read as "a twin that answers" rather than "a twin that must account for itself". Define it on first use.
- Nearest idea by theme: the Bath brief above.

**"Ask the Harbour" / "Ask the Harbor": no book of that title found.**

- Two web searches (one extended) and Open Library found none. asktheharbour.com did not resolve.
- Similar titles: The Harbour (Scott Bevan, 2017), The Harbour (Rachel McLean and Joel Hames), The Harbor (Katrine Engberg), Harbours and Their Masters (Mark Ashley-Miller, 2025).

**Not checked:** trademark registers (India, EU, US, WIPO), Amazon directly, company registers. Google Books and arXiv both refused my queries on rate limits. This is not legal clearance.

---

## G. Could not confirm

- PIB originals for SVAMITVA (site refused); July 2026 figures rest on news reports of the Parliament reply.
- Official GST e-invoicing notifications (threshold and 30-day rule).
- The $14.7 billion Volkswagen settlement and Ofwat's sampling finding, at source.
- Tokai 206 kg revised to 59 kg, at source.
- Any 2024 VAT gap figure for Italy.
- A measured (not simulated) energy saving from a building twin.
- How often utility customer-to-transformer records are wrong.
- Any 2025-26 Indian closure order specifically for tampering with online monitors. The pollution board's 2018 tampering warning was seen in search only.
- The legal text of EPBD Article 12.
