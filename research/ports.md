# Container ports: research notes

Compiled 23 December 2026 for the digital twin book and the port simulator.

**How to read the labels**

- **[READ]** The page or PDF itself was opened. PDFs were text-extracted and the passage read directly. Web pages were read through a page-reading tool that answers questions about the page, so check any wording before quoting it.
- **[SEARCH ONLY]** Seen only in a search summary. Do not print without opening the source.
- **[DERIVED]** Our own arithmetic from figures marked READ.

**Sites that refused automated reading:** UNCTAD, World Bank Open Knowledge, US BTS, US MARAD, ACCC, BITRE, PIB, Port Technology, Splash247, Seatrade. EUR-Lex returned an empty page. Where possible another publisher was used, and that is stated.

---

## A. Benchmarks

### A1. Gross crane moves per hour (one quay crane)

| Figure | Value | Period | Status |
|---|---|---|---|
| World average, all ship sizes | **23.5** | 2023 data | [READ] [1] |
| Lowest group (ships under 1,500 TEU) | 9.4% below average | 2023 | [READ] [1] |
| Highest group (8,501-13,500 TEU) | 3.6% above average | 2023 | [READ] [1] |
| Vizhinjam, best month | 30.12 | Jan 2026 | [READ] news agency report, no data source given [2] |
| Tianjin Section C | 39 | 2022 | [READ] Huawei-paid article [3] |
| Yangshan Phase IV, fastest single crane | over 60 (peak, not average) | reported Aug 2026 | [READ] state media [4] |
| Qingdao automated terminal, record | 60.2 (record run on 1 Jan 2024) | 2024 | [READ] presentation hosted by UNESCAP [5] |
| US planning maximum for a modern crane | 35 | 2016 | [SEARCH ONLY] BTS slides |

- Definition [READ] [1]: total moves divided by total gross crane hours, with no deductions. A 20 ft and a 40 ft box each count as one move.
- The World Bank finds crane speed hardly changes with ship size or call size. What shortens a call is **how many cranes work the ship** [READ] [1]. This is a useful lesson for the simulator.
- Cranes per ship rise with call size: 1.5 for calls under 250 moves, 2.6 for 1,001-1,500, about 3.5 for 2,001-2,500, and 4.4 to 4.7 for calls above 4,000 [READ, chart labels; the order of the top two bars was unclear in the extracted text] [1].

[1] World Bank / S&P Global, Container Port Performance Index 2023 (June 2024), pages 21-24: https://documents1.worldbank.org/curated/en/099060324114539683/pdf/P17583313892300871be641a5ea7b90e0e6.pdf
[2] IANS, 5 Feb 2026: https://ianslive.in/vizhinjam-ports-swift-scale-up-signals-indias-transhipment-ambitions--20260205180224
[3] Euronews partner content, 12 Dec 2022: https://www.euronews.com/next/2022/12/12/huaweis-revolutionary-vision-for-ports-sets-sail-with-ai-powered-hub-utilising-5g-and-gree
[4] People's Daily Online, 13 Aug 2026: https://en.people.cn/n3/2026/0813/c90000-20488290.html
[5] https://www.unescap.org/sites/default/d8files/event-documents/C02China.pdf

### A2. Berth productivity (all cranes on one ship)

| Figure | Moves per ship per hour | Year | Status |
|---|---|---|---|
| Ships of 13,000+ TEU, average | 118 / 118 / 116 | 2012 / 2013 / 2014 | [READ] [6] |
| Jebel Ali (ranked 1st) | 131 | 2014 | [READ] [6] |
| Tianjin / Qingdao | 127 / 126 | 2014 | [READ] [6] |
| Best named terminal figure (Qingdao Qianwan) | 136 | 2014 | [READ] [6] |

These are **old (2014)**. No newer open world figure was found.

Minutes per container move by call size, average of 25 economies, 2024 [READ] [7]:

| Moves in the call | <500 | 501-1,000 | 1,001-1,500 | 1,501-2,000 | 2,001-2,500 | 2,501-3,000 | 3,001-4,000 | 4,001-6,000 | >6,000 |
|---|---|---|---|---|---|---|---|---|---|
| 25-economy average | 4.4 | 2.4 | 1.7 | 1.4 | 1.2 | 1.1 | 0.9 | 0.8 | 0.7 |
| India | 3.5 | 2.3 | 1.3 | 1.0 | 0.8 | 0.8 | 0.8 | 0.7 | - |
| China | 3.5 | 2.0 | 1.3 | 0.9 | 0.8 | 0.7 | 0.6 | 0.5 | 0.4 |

[DERIVED] 0.7 minutes per move is about 86 moves an hour. The report does not state in this table which time base it divides by, so do not call this "berth productivity".

[6] The Maritime Executive, 27 June 2015, citing JOC / IHS: https://maritime-executive.com/article/ports-struggling-with-ever-larger-container-ships
[7] World Bank / S&P Global, CPPI 2020 to 2024 (Sept 2025), Table 5.2, page 45: https://documents1.worldbank.org/curated/en/099091925073051415/pdf/P509479-9781ba16-3dbc-4064-9d8f-8eaf9951e09d.pdf

### A3. Ship's time in port

**These figures use different clocks. Never mix them in one chart.**

| Figure | Value | What it measures | Status |
|---|---|---|---|
| World average port call | **40.5 hours** (2023); 36.8 (2022) | Total port hours in the World Bank index | [READ] [1] |
| Share spent moving cargo | about 60% (2023) | same | [READ] [1] |
| Share spent moving cargo, newer | 53.5% | World Bank guide reported Nov 2026 | [READ] in a news report [8] |
| Average wait before berth | 12.3 hours, plus 4.1 to approach the berth | same guide | [READ] in a news report [8] |
| Berthed to first move / last move to departure | 2.1 h / 2.3 h | same guide | [READ] in a news report [8] |
| UNCTAD median, container ships | 0.7 days (2018), 0.8 days (2021) | UNCTAD's own port-call data | [SEARCH ONLY] UNCTAD refused access |
| UNCTAD-sourced average, 2024 | over 12 h developing, above 8 h developed | Monthly series quoted by World Bank | [READ] [7] |

Average hours in port by call size, 2024 [READ] [7, Table 5.1, page 44]:

| Moves | <500 | 501-1,000 | 1,001-1,500 | 1,501-2,000 | 2,001-2,500 | 2,501-3,000 | 3,001-4,000 | 4,001-6,000 | >6,000 |
|---|---|---|---|---|---|---|---|---|---|
| 25-economy average | 21.8 | 29.4 | 35.0 | 39.4 | 43.8 | 47.9 | 53.5 | 63.2 | 86.7 |
| India | 20.4 | 27.9 | 26.5 | 28.5 | 31.7 | 38.2 | 46.3 | 50.4 | - |
| Singapore | 19.6 | 22.6 | 26.6 | 30.0 | 32.6 | 35.7 | 38.4 | 44.5 | 48.3 |
| China | 18.7 | 24.0 | 27.4 | 27.5 | 29.3 | 30.9 | 32.4 | 38.2 | 47.0 |
| United States | 20.3 | 29.6 | 40.6 | 51.1 | 59.6 | 67.2 | 74.3 | 86.2 | 116.0 |

The average is unweighted across the 25 economies.

JNPA (Nhava Sheva) index score: 66 (2020), 62, 35, 48, **100 (2024)** [READ] [7].

[8] trans.info, 17 Nov 2026, on the World Bank "Container Terminal Performance Improvement Guide": https://trans.info/en/world-bank-container-terminals-capacity-congestion-514704

### A4. Container dwell time (box waiting in the port)

| Place | Value | Period | Status |
|---|---|---|---|
| World median, 76 ports | 3.1 days (2024), 4.2 days (2023) | UNCTAD RMT 2025 | [READ] second-hand, in Marine Insight [9] |
| JNPA, imports | 28.5 hours | Dec 2025 | [READ] [10] |
| JNPA, imports | **87.8 hours** (May 2026), **59.5 hours** (June 2026) | 2026 | [READ] [11] |
| JNPA, imports by truck / by train | 51.3 h / 157.3 h | June 2026 | [READ] [11] |
| JNPA, exports | 78.6 hours | June 2026 | [READ] [11] |
| Los Angeles-Long Beach, imports leaving by truck | 2.59 days | Apr 2026 | [READ] [12] |
| Los Angeles-Long Beach, leaving by rail | 5.06 days | Apr 2026 | [READ] [12] |
| Port Houston, imports / exports | 3.53 / 9.03 days | 12 weeks to 24 Nov 2025 | [READ] [13] |

JNPA import dwell more than doubled between December 2025 and June 2026. The report does not explain why. Do not present the December figure as "normal" without this note. 86% of JNPA import boxes leave by truck, 14% by train (June 2026).

[9] https://www.marineinsight.com/why-were-up-to-75-of-container-moves-at-one-terminal-classed-as-unproductive/
[10] NICDC Logistics Data Services for JNPA, Dec 2025: https://www.jnport.gov.in/uploads/pdf/ia_report/121/LDB_Report_Dec_2025.pdf
[11] Same series, June 2026: https://www.jnport.gov.in/uploads/pdf/ia_report/127/NLDS_Report_June_2026.pdf
[12] FreightWaves, 20 May 2026: https://www.freightwaves.com/news/truck-dwell-holds-rail-up-at-la-long-beach
[13] Weekly Terminal Status Report, 24 Nov 2025: https://porthouston.com/wp-content/uploads/2025/11/Terminal-Status-Report-11.24.2025.pdf

### A5. Truck turn time

| Place | Minutes | Period | Status |
|---|---|---|---|
| Port Houston, Barbours Cut / Bayport | 42 / 43 | week to 24 Nov 2025 | [READ] [13] |
| Port Houston, one box / two boxes | 36 / 57 (Barbours Cut), 35 / 54 (Bayport) | same | [READ] [13] |
| APM Terminals Maasvlakte, Rotterdam | 29.4, on one record day (2,586 transactions) | 2 July 2025 | [READ] [14] |
| Los Angeles-Long Beach | 90 | Q4 2018, and July 2017 | [READ], old [15][16] |

Definitions differ. The Los Angeles figure includes the queue outside the gate, measured by truck GPS [READ] [16]. No JNPA truck turn time was found.

[14] https://www.apmterminals.com/en/maasvlakte/about/news-and-updates/2025/250718-New-record-truck-transactions-and-faster-turnaround-times-at-our-terminal
[15] FreightWaves, 23 Jan 2019: https://www.freightwaves.com/news/maritime-congestion-hits-ny-la-drayage
[16] Transport Topics, 15 Aug 2017: https://ttnews.com/articles/truck-turn-times-deteriorate-ports-los-angeles-long-beach

### A6. How full is too full

- Congestion risk generally rises above **70%** and becomes more serious above **80%**. The exact point differs by terminal. World average was 72.2% in 2025. [READ] in a news report of the World Bank guide [8]. **Note:** this is *terminal capacity utilisation*, not yard occupancy alone.
- Rotterdam and Antwerp yards regularly passed 90% earlier in 2026 [READ] [8].
- Port Houston "effective yard utilisation": 57% and 62% in the week to 24 Nov 2025, 74% and 66% the week before [READ] [13].
- **Not confirmed:** a primary source giving one yard-occupancy threshold. A TU Delft thesis says performance drops sharply past a terminal-specific threshold, but the file was too large to open [SEARCH ONLY]: https://repository.tudelft.nl/file/File_1a60914d-c008-4893-ad06-4ffdba3d58ef?preview=1

For the simulator: a gentle slowdown from 70% and a steep one from 80% is a reasonable **modelling assumption**. Label it as that.

### A7. Unproductive moves (reshuffles)

- At one terminal, **up to 75%** of all handling moves were classed as unproductive. About 51% of those involved boxes needing a pre-clearance service. [READ] [17]
- Unnamed terminal, an upper bound, and a preprint. It is **not** an industry average.
- In the same data, 8% of boxes left within two days and 28% stayed over seven days [READ] [17].
- **Not confirmed:** any typical industry share. No number should be printed as "typical".

[17] Villalobos et al., "Toward Reducing Unproductive Container Moves", 2026: https://arxiv.org/pdf/2604.06251

### A8. Quay crane size

| Crane | Outreach | Lift height | Boxes across | Status |
|---|---|---|---|---|
| Panamax class | up to 38 m | 30 m | - | [READ] [18] |
| Post-Panamax | up to 45 m | 35 m | - | [READ] [18] |
| Super post-Panamax | up to 53 m | 40 m | - | [READ] [18] |
| Megamax class | above 53 m | 40 m+ | - | [READ] [18] |
| Charleston, Leatherman (ZPMC) | 69.49 m | 51.51 m | 26 | [READ] [19] |
| Salalah (ZPMC, 2024) | **75 m** | **58 m above rail**, 77 m total hoist | - | [READ] [20] |

Megamax speeds: hoist 90-180 m/min, trolley 210-240 m/min, gantry travel 45 m/min. Load 40-50 t single, 65 t twin, 100 t tandem [READ] [18].

[18] Liebherr: https://www.liebherr.com/en/can/products/maritime-cranes/port-equipment/container-bridges/ship-to-shore-container-cranes.html
[19] South Carolina Ports: https://scspa.com/cargo/facility-features/ship-to-shore-crane-specs/
[20] Port of Salalah: https://salalahport.com.om/press-release-details/first-cranes-arrive-as-part-of-usd-300-million-port-of-salalah-expansion ; PortNews, 19 Feb 2024: https://en.portnews.ru/news/359814

### A9. Largest ships

- **MSC Irina: 24,346 TEU, 399.9 m long, 61.3 m wide**, boxes up to 26 tiers high. Called at Vizhinjam 9-10 June 2025. [READ] [21]
- CMA CGM Grand Palais: 24,000 TEU, 399 x 61.3 m, depth 33.5 m, design draft 14.5 m, delivered 17 March 2026 [READ] [22].
- **Not confirmed:** that MSC Irina still holds the record in December 2026. Write "24,346 TEU, described as the largest when it called in June 2025".

[21] Adani Ports, 9 June 2025: https://www.adani.com/newsroom/media-releases/worlds-largest-container-ship-msc-irina-makes-historic-debut-at-vizhinjam-international-seaport
[22] Shanghai government, 19 Mar 2026: https://english.shanghai.gov.cn/en-GreenShipping-ShippingCenter/20260319/fca3a155fcfd43d49ff56e1172f7a84a.html

### A10. Container dimensions (outside)

| Type | Length | Width | Height |
|---|---|---|---|
| 20 ft | 6.058 m | 2.438 m | 2.591 m |
| 40 ft standard | 12.192 m | 2.438 m | 2.591 m |
| 40 ft high cube | 12.192 m | 2.438 m | 2.896 m |
| 45 ft high cube | 13.716 m | 2.438 m | 2.896 m |

Maximum gross mass in the current ISO 668 table: 36,000 kg [READ] [23]. Many carriers still list 30,480 kg, the older rating [SEARCH ONLY]. The 40 ft standard length is taken from the high cube row.

[23] Wikipedia, ISO 668 (secondary; the standard itself is paid): https://en.wikipedia.org/wiki/ISO_668

---

## B. Wind limits for quay cranes

From the TT Club / ICHCA / PEMA safety paper, October 2019 edition [READ] [24]:

| Item | Wind speed | km/h [DERIVED] |
|---|---|---|
| Recommended maximum operating wind | **18-19 m/s**, depending on crane design | 65-68 |
| Gantry brakes must stop and hold the crane, wind from behind | 28 m/s | 101 |
| Rail brakes designed for | 35 m/s | 126 |

- Wind at 90 m height is 3 to 4 m/s stronger than at 10 m.
- An alarm must sound at the limit, but the crane must **not** switch itself off. It needs power to travel to its storm pins.
- Storm pins stop a crane sliding along the rail. Tie-downs stop it lifting off.
- **Conflict:** an earlier Port Technology version gives 22 m/s operating and 40 m/s for the brakes [SEARCH ONLY]. Use the 2019 figures.
- 20 m/s (72 km/h) is widely repeated, but the source found for it concerns tower cranes [SEARCH ONLY]. Do not use it for quay cranes.
- Each terminal sets its own limit from the crane maker's manual.

[24] https://www.ttclub.com/media/files/tt-club/port-equipment-information-papers/recommended-minimum-safety-features-for-quay-container-cranes.pdf

---

## C. Real port digital twins

**Overall finding:** almost every number comes from the port or its supplier. No independent before-and-after study was found.

| Port | What exists | Claimed result | Who claims it | Status |
|---|---|---|---|---|
| Rotterdam | Sensors and digital replica with IBM, Cisco, Axians, announced Jan 2018 | Up to one hour less berthing time, about $80,000 | IBM and the port, press release. A **forecast** | [READ] [25][26] |
| Rotterdam, PortXchange (port-call data sharing, **not a digital twin**) | Trial with Maersk ships from Sept 2019 | Idle time before departure cut from 47 to 32 minutes | Port of Rotterdam | [READ] [27] |
| Rotterdam, PortXchange with Shell | Trial | "Up to 20%" less waiting on departure; baseline 210 minutes | Shell and PortXchange | [READ] [28] |
| Singapore | Maritime Digital Twin of the whole port, launched 24 Mar 2025, built with GovTech | None published | Port authority (MPA) | [READ] [29] |
| Antwerp-Bruges | APICA, live 2D/3D twin; 460 smart cameras in Antwerp, 700 in Zeebrugge | Words only, no figures | The port | [READ] [30][31] |
| Tianjin | Twin announced Feb 2023 with Huawei; Section C automated since Oct 2021 | Stowage planning from hours to under 10 minutes; cranes 20% more efficient; 17% less energy, 60% fewer staff | Huawei | [READ] [32][3][33] |
| Shanghai Yangshan IV | Three-layer digital twin; 29 quay cranes, 121 yard cranes, 155 AGVs | About 30% above traditional terminals. Credited to central scheduling and automation, not the twin | Port operator (SIPG) | [READ] [4][33] |
| Qingdao | Digital twin framework, real-time 3D monitoring | No result tied to the twin | Research paper, via Port of Barcelona | [READ] second-hand [33] |

**India**

| Port | Position | Status |
|---|---|---|
| V.O. Chidambaranar (Tuticorin) | **First Indian major port with a digital twin**, opened 23 Feb 2026. "Up to 25%" shorter vessel turnaround is a design goal, not a result | [READ] [34] |
| JNPA (Nhava Sheva) | Tender early 2026; Softtech Engineers awarded **Rs 92.95 crore**, reported 25 Sept 2026. Core functions due Feb 2027, full operation Feb 2028. **Not live yet** | [READ] [35][36] |
| Vizhinjam | India's first semi-automated container port. The Adani port CEO says digital twins and vessel traffic systems made with IIT Madras are being deployed across major ports. He does not say one runs at Vizhinjam | [READ] [2][37] |
| Visakhapatnam | **No digital twin found** | [SEARCH ONLY] |

Tuas: no source read here ties a named digital twin to Tuas terminal operations. Do not claim one.

[25] Supply Chain Dive, 31 Jan 2018: https://supplychaindive.com/news/ibm-digitize-port-of-rotterdam/516006
[26] Maritime Executive, 2 Feb 2018: https://maritime-executive.com/article/rotterdam-commissions-digital-twin-of-port-infrastructure
[27] PortNews, 28 May 2020: https://en.portnews.ru/news/296525
[28] PortXchange, 27 Jan 2022: https://port-xchange.com/reduce-idle-time-on-departure-liquid-bulk
[29] MPA, 26 Mar 2025: https://www.mpa.gov.sg/media-centre/details/singapore-advances-maritime-innovation-with-geospatial-partnerships-and-launches-maritime-digital-twin
[30] https://www.portofantwerpbruges.com/en/our-port/port-future/smart-port
[31] https://sustainableworldports.org/project/port-of-antwerp-bruges-apica-digital-twin/
[32] RCR Wireless, 24 Feb 2023: https://www.rcrwireless.com/20230224/featured/huawei-tianjin-port-group-develop-digital-twin-port
[33] PierNext, Port of Barcelona: https://piernext.portdebarcelona.cat/en/technology/digital-twins-the-cornerstone-of-chinas-port-strategy
[34] Maritime Gateway, 13 Mar 2026: https://www.maritimegateway.com/v-o-chidambaranar-port-becomes-the-first-indian-major-port-to-implement-digital-twin
[35] PSU Watch, 25 Sept 2026: https://psuwatch.com/amp/story/newsupdates/jnpa-awards-rs-9295-crore-to-softtech-engineers-for-digital-project
[36] India Shipping News, 1 Apr 2026: https://indiashippingnews.com/ports/jnpa-moves-ahead-with-digital-twin-technology-to-transform-port-operations/
[37] The Week, 15 Sept 2025: https://www.theweek.in/news/maritime/2025/09/15/the-week-maritime-conclave-2025-mega-ports-connectivity-equally-vital-says-pradeep-jayaraman-avppl-ceo.html

---

## D. Real disruptions

### D1. Ever Given, Suez Canal, 2021

- Aground 23 March 2021, 07:40 local. Refloated 29 March, 15:05. Backlog cleared 3 April. [READ] [38][39][40]
- [DERIVED] 6 days, 7 hours, 25 minutes.
- Ship 400 m long, 59 m wide, over 20,000 TEU. Speed about 13.5 knots against a normal 7.5-8.5. [READ] [38]
- Gusts above 40 knots [READ] [39].
- Normal traffic about 50 ships a day [READ] [38].
- **Ships waiting (sources differ):** 367 on 29 March [40]; more than 400 [39]; more than 430 forced to wait [38]. Safest wording: "around 400 ships".
- **Trade held up:** about $9.6 billion a day. A rough estimate from Lloyd's List figures, and it means *delayed*, not lost [READ] [41].
- The Canal Authority claimed $916 million. Settled 4 July, terms not published [READ] [40].
- 27 ships went round the Cape; more than 30,000 cubic metres of sand removed [READ] [38].

[38] Port Economics, Management and Policy: https://porteconomicsmanagement.org/suez-canal-blockage-2021/
[39] https://en.wikipedia.org/wiki/2021_Suez_Canal_obstruction
[40] Supply Chain Dive timeline: https://www.supplychaindive.com/news/timeline-ever-given-evergreen-blocked-suez-canal-supply-chain/597660/
[41] Al Jazeera / Bloomberg, 25 Mar 2021: https://www.aljazeera.com/economy/2021/3/25/suez-blockage-seen-halting-9-6-billion-a-day-of-ship-traffic

### D2. Los Angeles-Long Beach queue, 2020-2022

- Began October 2020, declared over 23 November 2022, after 25 months [READ] [42].
- **Peak: 109 ships on 9 January 2022** [READ] [43]. The peak was in 2022, not 2021.
- 86 ships on 16 November 2021; 96 on 3 December 2021, carrying capacity of 732,263 TEU [READ] [44].
- The counting rule changed on 16 November 2021. Before, ships raced across the ocean to join the line. After, a ship's place was set by its calculated arrival time, so it could slow down or wait far out. At the peak only 12 of 109 were near the port [READ] [43][44].
- Useful for the book: **better information and a fairer rule thinned the crowd at the port without adding a berth.** The total queue still kept growing until January 2022.

[42] gCaptain: https://gcaptain.com/los-angeles-and-long-beach-containership-backup-has-officially-ended/
[43] USC Sea Grant, 30 June 2023: https://dornsife.usc.edu/uscseagrant/2023/06/30/24-solving-containership-queuing-at-west-coast-ports/
[44] FreightWaves, 5 Dec 2021: https://www.freightwaves.com/news/its-official-96-container-ships-are-waiting-to-dock-at-socal-ports

### D3. Baltimore Key Bridge, 2024

- The Dali (984 ft) hit the bridge on 26 March 2024 at about 01:29. **Six highway workers died** [READ] [45].
- Cause (NTSB): power loss from a loose signal wire. A wire label had been fitted wrongly, so the wire did not sit properly [READ] [45].
- Ship refloated 20 May. Full channel, 700 ft wide and 50 ft deep, reopened **10 June 2024**. [DERIVED] 76 days, about 11 weeks. [READ] [46]
- About 50,000 tons of wreckage removed; 1,587 responders at the peak [READ] [46].
- April 2024 against April 2023: exports down 86%, imports down 71% (Forbes analysis of Census data) [READ] [46].

[45] NTSB: https://www.ntsb.gov/investigations/pages/dca24mm031.aspx
[46] CBS News Baltimore, June 2024: https://www.cbsnews.com/baltimore/news/main-channel-to-port-of-baltimore-fully-restored-11-weeks-after-key-bridge-collapse/

---

## E. Shore power and emissions

### E1. The EU rule

EUR-Lex returned an empty page, so this comes from Lloyd's Register and Transport & Environment, not the legal text.

- **Ships (FuelEU Maritime, 2023/1805):** from **1 January 2030**, container and passenger ships over 5,000 GT must use shore power for all electrical demand at the quay in main EU (TEN-T) ports. From 1 January 2035, in any EU port that has it. [READ] [47]
- Exceptions include stays under two hours, zero-emission technology, and emergencies. Penalty: EUR 1.5 x power demand x non-compliant hours. [READ] [47]
- **Ports (AFIR, 2023/1804):** enough supply for at least **90%** of calls by those ships. Applies to ports with more than 100 container ship calls a year (40 for ro-ro passenger ships, 25 for cruise ships). [READ] [48][49]
- Only 309 MW was installed, in 51 EU ports. The EU needs three to four times as much by 2030. The rules would cut at-berth CO2 by only 24%, because many ship types are left out. [READ] [50] (study published Oct 2023)

### E2. Power used at berth (auxiliary engines, kW)

IMO figures, as reproduced by TNO [READ] [51]:

| Ship size (TEU) | At berth | At anchor | Manoeuvring | At sea |
|---|---|---|---|---|
| 0-999 | 370 | 450 | 790 | 410 |
| 1,000-1,999 | 820 | 1,200 | 1,750 | 900 |
| 2,000-2,999 | 610 | 910 | 1,900 | 920 |
| 3,000-4,999 | 1,100 | 1,350 | 2,500 | 1,400 |
| 5,000-7,999 | 1,150 | 1,600 | 2,800 | 1,450 |
| 8,000-11,999 | 1,150 | 1,600 | 2,900 | 1,800 |
| 12,000-14,499 | 1,300 | 1,800 | 3,250 | 2,050 |
| 14,500 and above | 1,400 | 1,950 | 3,600 | 2,300 |

(TNO prints the 12,000 row as "12,000-14,999", overlapping the next row; read here as a misprint.)

TNO's measured visits varied widely around these averages, and refrigerated boxes were the main reason. Boilers are extra and are not replaced by shore power.

### E3. CO2 per kWh

| Source of power | g CO2 per kWh | Status |
|---|---|---|
| Ship's auxiliary engine, marine diesel | **690** | [READ] CARB 2011, quoted by EPA [52] |
| Ship's auxiliary engine, heavy fuel oil | 722 | [READ] same [52] |
| Indian grid average, 2023-24 | 727 | [READ] second-hand, CEA version 20 [53] |
| EU grid average, 2024 | 213 | [READ] Ember [54] |

- Cross-check [DERIVED]: 215 g fuel per kWh x 3.206 g CO2 per g diesel = 689 g. Both inputs appear in IMO resolution MEPC.364(79) [READ] [55].
- **Important for an Indian port:** at 727 g, the average Indian grid is slightly dirtier per kWh than the ship's own diesel engine. Shore power there still removes smoke and NOx from the harbour, but it cuts CO2 only if the port buys cleaner electricity. The EU grid cuts it by about 69% [DERIVED]. Line and conversion losses are ignored.
- The CEA has since issued newer versions (21 and 22). They could not be opened, so check for an updated figure.

Worked example [DERIVED]: a 14,500+ TEU ship, 24 hours at berth, 1,400 kW = 33,600 kWh.

| Power source | Tonnes CO2 |
|---|---|
| Ship's diesel | 23.2 |
| EU average grid | 7.2 |
| Indian average grid | 24.4 |

### E4. How much shore power cuts

From the EPA review (2017), all estimates [READ] [52]:

- California rule: PM down 75%, NOx down 74%, net CO2 down 38-55% including power generation.
- Long Beach (2004 study): NOx down more than 99%, PM down 83-97%.
- Charleston, cruise ships: NOx 98%, SO2 73%, CO2 26%.
- UK average grid, 2005: NOx 92%, CO2 25%.

The pattern: NOx falls nearly to zero; the CO2 saving depends on the grid.

[47] https://www.lr.org/en/services/statutory-compliance/fueleu-regulation/zero-emission-requirements-for-energy-used-at-berth/
[48] https://www.lr.org/en/services/statutory-compliance/fueleu-regulation/alternative-fuels-infrastructure-regulation/
[49] Transport & Environment, July 2023: https://uploads.transportenvironment.org/production/files/202307_AFIR_for_ports_Explainer_Briefing_TE-1.pdf
[50] ICCT, Oct 2023: https://theicct.org/publication/shore-power-EU-oct23/
[51] TNO 2025 R12590, 30 Nov 2025, Table A.1: https://publications.tno.nl/publication/34645405/HETIDOJD/TNO-2025-R12590.pdf
[52] US EPA, 420-R-17-004, 2017, Tables 1 and 22: https://www.epa.gov/sites/production/files/2017-05/documents/420r17004-2017-update.pdf
[53] Saur Energy on CEA version 20.0: https://www.saurenergy.com/solar-energy-news/ceas-co2-baseline-database-impact-of-re-on-indian-grid-emissions-intensity
[54] Ember, European Electricity Review 2025: https://ember-energy.org/latest-insights/european-electricity-review-2025/five-years-of-progress/
[55] https://wwwcdn.imo.org/localresources/en/OurWork/Environment/Documents/annex/RESOLUTION%20MEPC.364(79).pdf

---

## F. History: the Ideal X

- **26 April 1956**, Port Newark, New Jersey, to Houston, arriving five days later. **58 containers**, 35 ft long, on a converted tanker that also carried 15,000 tons of petroleum. Loaded in under eight hours. [READ] [56]
- Loading cost: **$5.83 per ton before, 15.8 cents after** [READ] [57], written by Marc Levinson, author of *The Box*.
- [DERIVED] About 97% lower, roughly 37 times cheaper.
- **Conflict:** Wikipedia says $5.86 and 16 cents, "36-fold", citing a 2009 magazine article [READ] [58]. Use Levinson's figures.
- It covers **loading only**, and was McLean's own calculation. It is not the cost of the whole voyage.

[56] https://transportgeography.org/contents/chapter1/the-setting-of-global-transportation-systems/idealx-first-containeriship-1956/
[57] https://worksthatwork.com/2/intermodal-container
[58] https://en.wikipedia.org/wiki/Malcom_McLean

---

## G. Software and standards

### G1. Terminal operating systems (TOS)

- A TOS plans and tracks the berth, the yard and the gate.
- **Kaleris N4 (formerly Navis):** the company claims 620+ marine terminals across its products and about 50% of world cargo [READ] [59]. In 2017 Navis claimed 316 sites, about 25% of terminals [READ] [60]. Vendor claims.
- Rivals named in 2017: CyberLogitec, Total Soft Bank, Tideworks, Jade [READ] [60].
- Chinese ports build their own: ITOS at Yangshan, A-TOS at Qingdao [READ] [5].

[59] https://kaleris.com/solutions/terminal-operating-system/
[60] FreightWaves, 21 Apr 2017: https://www.freightwaves.com/news/special-coverage-navis-thinks-outside-the-terminal

### G2. DCSA (Digital Container Shipping Association)

- Neutral, non-profit, nine member carriers. Just-in-Time Port Call standard, 16 Nov 2021: 50 event timestamps across six stages of a port call [READ] [61]. Later versions list 100 or more [SEARCH ONLY].
- Member CEOs pledged electronic bills of lading: 50% within five years, 100% by 2030 [READ] [62].

[61] https://dcsa.org/newsroom/dcsa-publishes-complete-framework-of-just-in-time-standards-for-main-port-call-activities
[62] https://dcsa.org/100-percent-ebl/

### G3. UN/EDIFACT ship messages

- **BAPLIE:** the bay plan, listing what sits in each slot on the ship. SMDG recommends version 3.1; version 2.2.1 is still the most used [READ] [63].
- **MOVINS:** stowage instructions from the ship operator to the terminal [READ for versions, SEARCH ONLY for the definition] [63].
- **COPRAR:** load or discharge order to the terminal [SEARCH ONLY].

[63] SMDG: https://smdg.org/documents/edifact-migs-message-implementation-guidelines/ship-planning

### G4. ISO 6346 container number and check digit

Format: 3 owner letters, 1 category letter (U = freight container, J = detachable equipment, Z = trailer or chassis), 6 serial digits, 1 check digit [READ] [64].

**Algorithm**

1. Turn letters into numbers, skipping 11, 22 and 33:
   A10 B12 C13 D14 E15 F16 G17 H18 I19 J20 K21 L23 M24 N25 O26 P27 Q28 R29 S30 T31 U32 V34 W35 X36 Y37 Z38. Digits keep their value.
2. Multiply each of the first 10 values by 2 to the power of its position, counting from 0: 1, 2, 4, 8, 16, 32, 64, 128, 256, 512.
3. Add the products.
4. Take the remainder after dividing by 11.
5. If the remainder is 10, the check digit is 0. Otherwise it is the remainder.

**Verified example: CSQU3054383**

| | C | S | Q | U | 3 | 0 | 5 | 4 | 3 | 8 |
|---|---|---|---|---|---|---|---|---|---|---|
| Value | 13 | 30 | 28 | 32 | 3 | 0 | 5 | 4 | 3 | 8 |
| Weight | 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128 | 256 | 512 |
| Product | 13 | 60 | 112 | 256 | 48 | 0 | 320 | 512 | 768 | 4096 |

Sum 6185. 6185 = 11 x 562 + 3. **Check digit 3.** Recomputed here in Python with the same result.

```js
function iso6346CheckDigit(first10) {
  const v = {}; let n = 10;
  for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") { if (n % 11 === 0) n++; v[c] = n++; }
  const sum = [...first10].reduce((s, c, i) => s + (c in v ? v[c] : Number(c)) * 2 ** i, 0);
  return (sum % 11) % 10;
}
```

For demo data, avoid real owner codes. A made-up number with a valid check digit may still belong to a real box.

[64] https://en.wikipedia.org/wiki/ISO_6346 (secondary; the standard itself is paid)

---

## Not confirmed

1. UNCTAD's own median time in port for 2023 or 2024 (site refused access).
2. A typical industry share of reshuffles.
3. One primary-source yard-occupancy threshold. The 70% / 80% figures are terminal utilisation, read in a news report.
4. Current berth productivity. The latest found is 2014.
5. Recent Los Angeles truck turn times, and any JNPA truck turn time.
6. Whether MSC Irina is still the largest ship in December 2026.
7. Any independently measured digital twin result at any port.
8. A digital twin at Visakhapatnam, or one confirmed as running at Vizhinjam or Tuas.
9. The EU regulation text itself.
10. India's grid factor for 2024-25 or later.
11. MARAD, ACCC and BITRE productivity reports, which would add national crane and truck figures. Open them by hand if needed.
