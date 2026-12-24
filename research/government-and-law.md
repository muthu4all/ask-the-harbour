# Government twins, harms, law and privacy technology: research notes

Compiled 23 December 2026.

**How to read the labels**

- **[TEXT]** I read the document's own words (PDF text extracted and read).
- **[PAGE]** The page was opened, but through a fetch tool that returns a summary of it. Good for facts and figures; check wording against the page before quoting.
- **[SEARCH]** Seen only in a search summary. The page was not opened. Do not print without checking.
- **[CONFLICT]** Sources disagree.

---

## A. Where the idea came from

**Apollo 13 (1970)**

- NASA had 15 simulators for training astronauts and controllers. After the explosion, teams reset them with the damaged craft's new mass, centre of gravity and engine thrust, and the backup crew rehearsed procedures on them. The article says the simulators "obviously weren't called that at the time". Stephen Ferguson, Siemens, 14 April 2020. Siemens sells twin software, so it is an interested source. [PAGE] https://blogs.sw.siemens.com/simcenter/apollo-13-the-first-digital-twin/
- NASA's own wording is "living model". B. Danette Allen (NASA Langley), "Digital Twins and Living Models at NASA", Digital Twin Summit, 3-4 November 2021. It says NASA used multiple simulators and extended a physical model of the vehicle with digital components. [PAGE] https://ntrs.nasa.gov/citations/20210023699
- Edwin Z. Crues (NASA Johnson), IEEE Aerospace Conference, March 2026: the Apollo 13 living models "would now be called a digital twin". [PAGE] https://ntrs.nasa.gov/citations/20250006097

**Grieves, 2002**

- Grieves and Vickers (book chapter excerpt, circulated as a 2016 working paper): a 2002 University of Michigan presentation to industry, for forming a Product Lifecycle Management centre. The slide was called "Conceptual Ideal for PLM". It showed real space, virtual space and the data links between them. The model was then taught as the "Mirrored Spaces Model". [PAGE, a third-party copy] https://www.slideshare.net/slideshow/digital-twin-150870400/150870400

**The name**

- The same excerpt says the term was attached in *Virtually Perfect* (Grieves, 2011) by reference to the co-author's way of describing the model. The co-author is John Vickers of NASA. [PAGE] same URL
- Vickers says he offered the new name while working with Grieves on a NASA project. George Lawton, diginomica, 13 September 2023. No year is given. [PAGE] https://diginomica.com/grieves-and-vickers-history-digital-twins
- Many sources date the name to NASA's 2010 technology roadmap. [SEARCH]

**The story is disputed [CONFLICT]**

- Zhou, Zhang and others, "Revisiting Digital Twins", arXiv 2203.12867, section 2. [TEXT] https://arxiv.org/pdf/2203.12867
  - The term appeared in a 1997 article by Hernández and others, though without a definition.
  - Iwata's team at Osaka University had a "virtual manufacturing" version by 1993, nearly ten years before Grieves.
  - The authors find no conclusive documentary evidence that the twin came from Grieves's model.

**Safe wording for the book:** NASA practised the idea in 1970 without the name; Grieves set out the model in 2002; Vickers is credited with the name that stuck; the words had appeared in print by 1997. Avoid "invented by".

---

## B. Government twin programmes

### UK: Gemini Principles and the National Digital Twin Programme (NDTP)

- Gemini Principles: published December 2018 by the Centre for Digital Built Britain (CDBB). [PAGE] https://www.cdbb.cam.ac.uk/DFTG/GeminiPrinciples
- The nine, in three groups. [PAGE, third-party copy; the official PDF would not load] https://hackmd.io/@tea-platform/SkZaeVdR2
  - Purpose: public good, value creation, insight.
  - Trust: security, openness, quality.
  - Function: federation, curation, evolution.
- CDBB closed in March 2022. [PAGE, Wikipedia] https://en.wikipedia.org/wiki/Centre_for_Digital_Built_Britain
- NDTP had GBP 20 million for April 2022 to March 2025, led by the Department for Business and Trade, with its main demonstrator work on the Isle of Wight. [PAGE] https://www.gov.uk/government/consultations/enabling-a-national-cyber-physical-infrastructure-to-catalyse-innovation/outcome/enabling-a-cyber-physical-infrastructure-to-catalyse-innovation-government-response-html
- Five demonstrators: NOVA (renewables), IRIS (home retrofit), LISA (incident management), SALUS (vulnerable people in emergencies), VISTA (asset failure). All seeded on the Isle of Wight. The page reports no outcomes. [PAGE] https://ndtp.co.uk/demonstrators/
- March 2026 update: open-source sharing software, with Federator v1.0.0 and Management Node v1.0.0 called production-ready. The data catalogue is still pre-v1. The National Energy System Operator (NESO) has adopted the code. No figures for nodes or users, and no independent evaluation. [PAGE] https://ndtp.co.uk/integration-architecture/
- 5 October 2026: GBP 12 million over three years for data-sharing initiatives. GBP 3.75 million from DCMS supports NDTP. [PAGE] https://gds.blog.gov.uk/2026/10/05/building-the-foundations-for-better-data-sharing-across-the-uk/

**My reading:** the UK did not build one national twin. It built rules and plumbing so that separate twins can share. Eight years after the principles, the public evidence is software and one island's demonstrators, not measured national benefit.

### Virtual Singapore

- S$73 million programme, launched December 2014, led by the National Research Foundation. [SEARCH: ITU, PMI, others; the Reuters-based story timed out]
- Mapping (Singapore Land Authority), VentureBeat, 23 February 2022. [PAGE] https://venturebeat.com/business/how-singapore-created-the-first-country-scale-digital-twin
  - Capture cost fell from S$35 million to S$6 million, and time from two years to eight months.
  - More than 160,000 aerial images over 41 days, over 25 terabytes of street data, 0.1 metre accuracy.
  - The 2014 map had gone out of date, so capture had to be repeated.
  - Data was processed with no network access. This slowed technical support; officials called the trade-off necessary.
  - Note: these savings are for the mapping, not the S$73 million platform.
- Reuters-based coverage says government use was limited to computers not on the internet, partly over terrorism fears. [SEARCH] https://tribune.com.pk/story/1812805/entertainment
- No official evaluation and no confirmed 2026 status found. The Wikipedia page is flagged for suspected AI-written text; do not rely on it.

### India: Sangam Digital Twin (Department of Telecommunications, DoT)

- Launched February 2024 as a proof of concept through an expression of interest. Stage 1: two months, exploratory, no financial incentive. Stage 2: tentatively six months. Proposed inputs included CCTV, number-plate counts, drones, ticketing and telecom data. The article reports no detail on consent, retention or access control. Medianama, February 2024. [PAGE] https://www.medianama.com/2024/02/223-dot-sangam-digital-twin-event-manegement/
- Four events with over 400 participants. The last was at T-Hub Hyderabad, 10-11 July 2024, where an Outcome Document pointing to Stage 2 was released. [PAGE] https://indiaeducationdiary.in/?p=540121
- October 2025 (India Mobile Congress): a mobility twin shown with RJIL, Bharti Airtel and Nokia, using telecom-derived mobility data. A regulatory sandbox is planned. "Privacy-preserving" is claimed without detail. [PAGE] https://www.ibef.org/news/dot-showcases-telecom-powered-mobility-digital-twin-for-smarter-transport-planning
- The official site still said "Stage-I of Sangam Ongoing" when opened, though the page carries a 2024 footer and may be stale. [PAGE] https://sangam.tcoe.in/
- No published Stage 2 result found.

### EU: Destination Earth (DestinE)

- Went live 10 June 2024. Users grew from zero to more than 5,000 in phase 2, and services from about 10 to more than 30. Phase 3 from July 2026. ESA, 2 February 2026. [PAGE] https://www.esa.int/Applications/Observing_the_Earth/Europe_s_digital_Earth_gets_ready_to_grow_user_community
- Phase 3 runs to June 2028. Two twins operate: climate adaptation, and weather extremes. ECMWF, 30 June 2026. [PAGE] https://www.ecmwf.int/en/about/media-centre/news/2026/destination-earth-moves-its-third-phase
- Initial funding EUR 150 million; a full Earth twin is the goal for 2030. Eunews, 27 December 2023. [PAGE] https://www.eunews.it/en/?p=288371
- A further indicative EUR 120 million in the 2025-2027 work programme. [SEARCH]
- Useful contrast: DestinE models weather and climate, not named people, so its privacy risk is low.

### Cities

**Helsinki**
- 40 years of digital city modelling. Uses include comparing solar options, wind simulation, viewing plans in 3D and fire-service practice. No costs given. City of Helsinki, 1 December 2026. [PAGE] https://www.hel.fi/en/news/the-3d-city-model-of-helsinki-among-the-best-in-the-world-40-years-of-development-opens-up-new-ways
- The Kalasatama pilot made two models, both released as open data. [PAGE] https://interoperable-europe.ec.europa.eu/collection/elise-european-location-interoperability-solutions-e-government/solution/eulf-blueprint/best-practice-31
- Pilot dates 15 May 2018 to 31 January 2019. [SEARCH] The full report is too large for the fetch tool: https://www.hel.fi/static/liitteet-2019/Kaupunginkanslia/Helsinki3D_Kalasatama_Digital_Twins.pdf

**Rotterdam**
- Programme manager Roland van der Heijden, 7 February 2023: eight of ten applications never get past the pilot stage, because each is built in its own silo. The city acts as driver and risk investor. Commercial parties run the platform under a governance board (still to be set up at that date). [TEXT, Dutch] https://vng.nl/sites/default/files/2023-02/Interview%20Rotterdam%20OpenUrbanPlatform.pdf
- Still naming the same problems on 9 September 2026: "Death by pilots", silos, missing digital infrastructure, lack of public supervision. [TEXT] https://www.itu.int/cities/wp-content/uploads/2026/09/2026-09-09-Roland-van-der-Heijden.pdf
- The eight-in-ten figure is one manager's estimate, not a study.

---

## C. Cautionary tales

### Australia: Robodebt

- What it did: compared welfare claims with averaged annual income, then raised debts automatically. The practice was ended in November 2019. The Royal Commission's final report (7 July 2023) found the results inaccurate and not compliant with the Social Security Act. [TEXT, a regulator's overview] https://www.apra.gov.au/sites/default/files/2024-02/Robodebt%20Royal%20Commision%20-%20Overview%20of%20Final%20Report.pdf
- The Commissioner also faulted the oversight bodies (Ombudsman, legal services office, information commissioner, tribunal) for not stopping it. [TEXT] same URL
- 990 pages and 57 recommendations. Called "crude and cruel". Debt notices went to nearly half a million people. Probable illegality was evident by early 2017. The report links the scheme to suicides. SBS. [PAGE] https://www.sbs.com.au/news/article/criminal-charges-cruel-treatment-the-main-takeaways-from-the-robodebt-report/5jphhfnw6
- At least three known suicides linked by the inquiry; total repayment and compensation about A$2.4 billion. RNZ, 4 September 2025. [PAGE] https://www.rnz.co.nz/news/top/572102/australia-agrees-to-record-528-million-payout-to-victims-of-illegal-debt-recovery-scheme
- Second settlement: A$548.5 million in total, of which A$475 million is compensation. Approved by Justice Beach, Federal Court, 23 June 2026. Fixed payments from about October 2026; individual assessments not before mid-2028. [PAGE] https://gordonlegal.com.au/services/class-actions/robodebt-class-action-appeal/
- Up to 471,000 potential members. [PAGE] https://www.sbs.com.au/news/article/robodebt-class-action-compensation-whats-next-for-victims/yturl57q3
- [CONFLICT] The A$1.76 billion figure: RNZ says it was *recovered* from people; other summaries say debts *withdrawn or cancelled*. RNZ also reports more than A$720 million *repaid*. Write "about A$1.76 billion in unlawful debts" and avoid saying it was all collected.
- Do not mix with "income apportionment", a different method: A$4.31 billion in debts, almost three million people. [PAGE] https://www.sydney.edu.au/news-opinion/news/2025/07/28/the-ghost-of-robodebt.html

### Netherlands: childcare benefits scandal

- About 26,000 parents were wrongly accused between 2005 and 2019. The cabinet resigned on 15 January 2021. [PAGE, Wikipedia, flagged out of date] https://en.wikipedia.org/wiki/Dutch_childcare_benefits_scandal
- **The current count is much higher.** At 30 June 2026: 69,679 parents had applied and **44,045 were recognised as victims**, with an average award of EUR 40,664. The multi-year budget for repair is **EUR 11.8 billion**. Government progress report no. 23. [TEXT, Dutch] https://www.tweedekamer.nl/downloads/document?id=2026D44487
- The risk model used Dutch nationality yes/no as a factor, and civil servants were not told why a score was high. Amnesty, October 2021. [PAGE] https://www.amnesty.org/en/latest/news/2021/10/xenophobic-machines-dutch-child-benefit-scandal/
- Fine 1: EUR 2.75 million, 7 December 2021. Dual-nationality data should have been deleted in 2014; records on 1.4 million people remained in May 2018. [PAGE, Dutch] https://nos.nl/artikel/2408587-boete-voor-belastingdienst-van-2-7-miljoen-voor-discriminatie-toeslagenouders
- Fine 2: EUR 3.7 million, 12 April 2022, for the FSV fraud blacklist of about 270,000 people. No legal basis, wrong entries, kept too long. This is a separate system. [PAGE, Dutch] https://nos.nl/l/2424861
- 2,090 children of affected parents were placed out of home between 2015 and June 2022; 645 were still placed. **This does not show the scandal caused the placements**, and the page points to a finding of no evidence for that. [PAGE, Dutch] https://www.nji.nl/actueel/2090-uithuisplaatsingen-toeslagaffaire

### Netherlands: SyRI ruling, 5 February 2020

Hague District Court, ECLI:NL:RBDHA:2020:1878. English text read. [TEXT] https://biodiritto.org/ocmultibinary/download/4589/53571/1/ee2ce5d6e636f8e1bf4a1295d9c47e86/file/ECLI_NL_RBDHA_2020_1878.pdf

- 6.7: no "fair balance". The law was "insufficiently transparent and verifiable", so it had no binding effect, being contrary to Article 8(2) ECHR.
- 6.90: people could not defend themselves against a risk report, or track their own data.
- 6.93: used only in "problem districts"; a real risk of links based on bias, such as low income or migration background.
- 6.94: a human check for false positives was not enough by itself.
- 6.106: no independent assessment before the Minister's approval.
- 6.107: the court did **not** decide whether specific GDPR articles were broken. Do not write that SyRI "broke the GDPR".
- The state decided not to appeal, 23 April 2020. The minister's letter says the tool had not proved itself as efficient and effective, and that using new technology remains legitimate. [TEXT, Dutch] https://zoek.officielebekendmakingen.nl/kst-17050-593.pdf
- Five projects requested, two carried out, three cancelled. No new fraud found, according to 2019 reporting by De Volkskrant. [PAGE] https://algorithmwatch.org/en/syri-netherlands-algorithm/
- Up to 17 broad data categories; the model was never shown, even to the court. [PAGE] https://www.openglobalrights.org/landmark-judgment-from-netherlands-on-digital-welfare-states/

### Canada: Sidewalk Toronto

- Ontario Auditor General, 2018. [TEXT] https://www.auditor.on.ca/en/content/news/18_summaries/2018AR_summary_3.15.pdf
  - Bidders had six weeks for a complex request; a public art project had been given ten.
  - Sidewalk Labs received more information before the request than other bidders.
  - The board saw the agreement on Friday 13 October 2017 and approved it on Monday 16 October, one day before the public announcement. Its own committee had not reached consensus.
  - US$50 million from Sidewalk Labs was contingent on governments providing $1.25 billion for flood protection.
- Privacy adviser Ann Cavoukian resigned in October 2018 on learning that other parties would not have to strip identities from data at source. [PAGE] https://gizmodo.com/privacy-expert-resigns-from-alphabet-backed-smart-city-1829934748
- Cancelled 7 May 2020. The stated reason was "unprecedented economic uncertainty". The plan had shrunk from 190 acres to 12. [PAGE] https://statescoop.com/sidewalk-labs-pulls-out-of-toronto-quayside-project/
- The Canadian Civil Liberties Association had asked for judicial review in 2019. [PAGE] https://www.yorku.ca/osgoode/iposgoode/2020/05/21/sidewalk-labs-withdraws-from-quayside-development-project/
- Do not write that privacy killed the project. The company blamed the economy; the privacy dispute is context.

### What the four cases share (my synthesis)

1. Data collected for one purpose was reused to suspect people.
2. The person could not see or contest the reasoning.
3. The burden of proof moved to the citizen.
4. Oversight bodies existed and did not stop it.
5. Repair cost far more than doing it properly. The Dutch repair budget is EUR 11.8 billion.

---

## D. Law

### India: Puttaswamy

- 24 August 2017, nine judges, unanimous: privacy is a fundamental right but not absolute. A restriction must be provided by law, serve a legitimate state aim, and be proportionate. The lead opinion called for a data protection regime. [PAGE] https://globalfreedomofexpression.columbia.edu/cases/puttaswamy-v-india
- Aadhaar judgment, 26 September 2018, five judges, Chandrachud J dissenting. [PAGE] https://globalfreedomofexpression.columbia.edu/cases/puttaswamy-v-union-of-india-ii
  - Four-step proportionality: legitimate goal; suitable means; necessity (no equally effective, less restrictive option); balance.
  - Struck down: private parties requiring Aadhaar (s.57, to that extent), mandatory bank linking, mobile linking, and s.33(2) national-security disclosure.
  - Authentication logs cut from seven years to six months, and to process metadata only.
- A fourth element, procedural safeguards against abuse, is often attributed to Kaul J's 2017 opinion. I did not confirm this. Read the judgment before citing it.

### India: DPDP Act 2023 and Rules 2025

- Rules notified 14 November 2025, with 6,915 inputs received. Penalties up to Rs 250 crore for security failures and Rs 200 crore for breach-notice or children's data failures. Eighteen-month phase-in. Official explainer, 17 November 2025. [TEXT] https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf
- Phases: Board provisions at once; consent managers from 13 November 2026; main duties from **13 May 2027**. [PAGE] https://foxmandal.in/?p=62533
- [CONFLICT] Sources differ by a day or so (13 or 14 November; 12, 13 or 14 May). "Mid-May 2027" is safe.
- **So on 23 December 2026 the main duties are not yet in force.**
- The Board exists on paper but had no publicly announced Chairperson or Members as of the FoxMandal update dated 18 November 2026. [PAGE] same URL
- The Kerala High Court recorded in October 2026 that the Board would be functional within eight weeks. [PAGE] https://cadp.in/news/kerala-high-court-data-protection-board-functional-eight-weeks/ A tracker says still no appointments on 21 December 2026. [SEARCH]
- State exemption, s.17(2)(a): the Central Government may notify a state body and the Act then does not apply to it, on sovereignty, security, public order and related grounds. s.17(4) also relaxes erasure and some correction duties for the State. [PAGE] https://dpdpa.com/dpdpa2023/chapter-4/section17.html
- Critics say no reasons, time limit or outside review are required. LiveLaw opinion, 16 November 2026. [PAGE] https://www.livelaw.in/lawschool/articles/one-notification-away-how-dpdp-act-lets-state-switch-itself-off-558643
- Challenge pending: *Venkatesh Nayak v Union of India*, W.P.(C) 177 of 2026. The Supreme Court issued notice in February 2026. It attacks ss.17(1)(c), 17(2), 33(1), 36, 44(3) and Rules 17 and 23(2). [TEXT] https://www.dsci.in/files/content/documents/2026/case-brief-on-venkatesh-nayak_dpdp-act_final.pdf (The LiveLaw opinion says it knows of no such challenge; the case brief shows there is one.)

**Consequence for our proposal:** a government twin in India could be lawful under the DPDP Act and still fail Puttaswamy. The framework should commit to the constitutional test, not only the Act.

### EU

- GDPR Article 22: people can refuse decisions based solely on automated processing with legal or similarly significant effects, subject to exceptions. Where a contract or consent is the basis, they can get human intervention, state their view and contest. [PAGE] https://gdpr-info.eu/art-22-gdpr/
- Data Act: in force 11 January 2024, applies from 12 September 2025. Users can access data their connected products generate and share it with third parties. Public bodies can request private data for specific public-interest purposes such as emergencies. [PAGE] https://digital-strategy.ec.europa.eu/en/policies/data-act
- A change is pending: the Digital Omnibus (proposed 19 November 2025) would narrow government access to public emergencies. Council mandate agreed 21 October 2026; Parliament had no position and talks had not begun as of 28 October 2026. **Not law.** [PAGE] https://eudigitalpolicy.eu/instruments/data-omnibus/ and https://www.simmons-simmons.com/en/publications/cmw22o3tf0096u48se0l2lj5i/regulating-data-eu-data-act-more-october-2026-edition
- Battery passport: mandatory from **18 February 2027**. [PAGE] https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/batteries_en
- Covers light transport batteries, electric vehicle batteries, and industrial batteries above 2 kWh. **Three access groups:** the public; authorities and notified bodies; people with a legitimate interest such as repair or recycling. Reached by QR code. Regulation 2023/1542, Article 77. [PAGE, German copy] https://gesetze.legal/eu/vo_eu_2023_1542/77

**Useful model:** the battery passport is the best live legal precedent for "one record, different views for different people". It describes objects, not people.

---

## E. Proving without revealing: how ready is it?

| Technology | State in December 2026 | Use it for |
|---|---|---|
| Verifiable Credentials 2.0 | Finished web standard | Signed licences, certificates, tax status |
| Selective disclosure | In the EU wallet design; wallets arriving late | Showing one field only |
| Zero-knowledge proofs on ID | Working code, standards unfinished | Age or threshold checks, pilots |
| Range proofs | Mature mathematics, long used in cryptocurrency | "Within limit" without the number |

- **W3C Verifiable Credentials 2.0** became a W3C standard on 15 May 2025. Holders can show only part of a credential. [PAGE] https://www.w3.org/press-releases/2025/verifiable-credentials-2-0
- **EU wallet deadline: 24 December 2026.** On 14 December 2026, **no** country had a confirmed certified wallet. Denmark and Italy had national wallets in production before certification. Germany planned 2 January 2027. [PAGE, a vendor's tracker] https://www.eideasy.com/blog/eu-digital-identity-wallets-december-2026
- Euronews (16 September 2026) said 24 of 27 states would miss it. The Netherlands moved to late 2027 after a pilot reached 57 users. [PAGE] https://www.euronews.com/2026/09/16/eu-digital-wallet-24-of-27-members-will-miss-the-deadline
- **Why the wallet does not use zero-knowledge proofs yet.** HPI researchers, 25 June 2026. [TEXT] https://hpi.de/oldsite/fileadmin/user_upload/fachgebiete/lehmann/Projects/EUDI-ON_HPI.pdf
  - They are not on the list of agreed cryptographic mechanisms, and secure hardware does not support them.
  - Ordinary signatures make each showing linkable. If issuer and verifier collude, the person can be traced.
  - IETF and ETSI standards are still in progress.
  - Rough speeds (the authors call them guesses): BBS about 10 ms and 1 kB; proofs over existing ECDSA signatures about 400 ms and 300 kB.
- **Longfellow (Google)**: open-source zero-knowledge library for existing ID formats. Early versions independently reviewed; the reviews do not cover all later Rust changes. An internet draft exists. [PAGE] https://github.com/google/longfellow-zk
- **EU age-check app**: the Commission urged states on 29 April 2026 to offer it by the end of 2026. [PAGE] https://digital-strategy.ec.europa.eu/en/news/commission-urges-member-states-rollout-eu-age-verification-app The Commission page does not name zero-knowledge proofs; a third-party page says the design uses them. [PAGE] https://www.openideurope.eu/digital-identity/eu-age-verification/
- **Range proofs (Bulletproofs)**: a 64-bit proof takes 674 bytes; 1,000 were checked in 239 ms on one laptop core. Andrew Poelstra, Blockstream, 21 February 2018. [PAGE] https://blog.blockstream.com/en-bulletproofs-faster-rangeproofs-and-much-more/ Other implementations give 672 or 688 bytes. [SEARCH]

**The limit to state plainly:** a range proof shows that a *signed number* is within a limit. It cannot show that the meter was honest. Trust in the sensor, its calibration and its signing key still has to come from inspection.

---

## F. What a smart meter gives away

- **Presence at home.** Earlier work detects occupancy from meter data with 70-90% accuracy across a range of homes. Chen, Bovornkeeratiroj, Irwin and Shenoy, 2018, citing previous studies. [TEXT] https://dongchen0523.github.io/papers/icdcs18.pdf
- **What is on television.** Schirmer, Mporas and Sheikh-Akbari: 20 reference channels, one minute of viewing, 93.6% best accuracy (abstract). [TEXT] https://arxiv.org/pdf/2007.00326
  - **Important limit:** it used about 50 readings per *second* and simulated background noise. Meters reading every 15 or 30 minutes cannot do this.
- An earlier German study (Greveler, Justus, Loehr, 2012) used one reading every two seconds and needed five minutes of viewing. [SEARCH; site timed out]
- "Private Memoirs of a Smart Meter" (Molina-Markham and others, 2010). [SEARCH; site unreachable]
- **Fifteen-minute data is still revealing.** *Naperville Smart Meter Awareness v City of Naperville*, US Seventh Circuit, 16 August 2018. The court said such data can show when people are home, sleeping and eating routines, and which appliances they use. Collecting it **is a search** of the home, but a reasonable one, because it was not for prosecution and sharing with police needed a warrant or court order. The answer might change with shorter intervals or easier police access. [PAGE] https://caselaw.findlaw.com/court/us-7th-circuit/1947916.html and https://www.eff.org/node/99306
- **Netherlands: compulsion failed.** On 7 April 2009 the Senate debate was adjourned. The minister agreed to drop the penalty for refusal and make meters voluntary, after Article 8 objections and a Tilburg University report. [PAGE, official record, Dutch] https://zoek.officielebekendmakingen.nl/h-ek-20082009-1413-1427.html
  - [CONFLICT] Many sources say the Senate "rejected" the bills. The official record shows **no vote** that day.
- A revised, voluntary scheme passed in February 2011. [PAGE] https://privacyfirst.nl/en/?p=491

**Design rule this supports:** keep raw readings at the home; send the state only a monthly total, or a yes/no answer to a stated question.

---

## G. Not confirmed

- **Virtual Singapore:** the S$73 million figure and offline-only access on an opened page; any official evaluation; its 2026 status.
- **Sangam:** any Stage 2 result.
- **NDTP:** any independent evaluation or measured benefit.
- **Rotterdam and Helsinki:** programme cost or return.
- **NASA 2010 roadmap:** not opened. Its use of the term rests on others' accounts.
- **Puttaswamy:** Kaul J's fourth limb. Case summaries were read, not the judgments.
- **DPDP:** which state bodies, if any, have been notified under s.17(2)(a); whether the Board was appointed in December 2026.
- **EU wallets:** what happened on the deadline itself, which falls the day after these notes.
- **Battery passport:** Article 77 was read in a German copy. EUR-Lex returned an empty page.
- **Robodebt:** the full Royal Commission report was not opened; its findings come from a regulator's overview and news reports.
- **Greveler 2012 and Molina-Markham 2010:** originals not opened.

Pages that refused automated access or timed out: rechtspraak.nl, servicesaustralia.gov.au, pib.gov.in press pages, cbc.ca, justia.com, ice.org.uk, eprint.iacr.org, core.ac.uk, nds.rub.de.
