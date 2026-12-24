# Round 1: Architecture and AI seat

*Simulated expert viewpoint, written from memory: check named facts before the book uses them. Guesses are marked.*

**Position.** Worth building, but three claims are too strong. "With proof" hides the hardest problem: cryptography proves who said something, unaltered, never that it is true. "Never people" fails on contact: a house's hourly load shows when its owner sleeps. "Exact twin" does not exist, only a model good enough for named questions.

## 1. What exists, and what is new

| Already exists | Covers |
|---|---|
| BIM/IFC, CityGML | Buildings and cities, mostly shape and parts |
| Asset Administration Shell, DTDL, ISO 23247 | Industrial assets, twin interfaces, manufacturing twins |
| GS1 EPCIS, port messages (EDIFACT, DCSA) | Goods and container events |
| W3C Verifiable Credentials | Signed claims a holder presents |
| Data spaces, digital product passports | Governed sharing, product records |
| UK Gemini Principles | Purpose, trust and function for a national twin |
| X-Road and Estonia's data tracker | Exchange between agencies; citizens see many of the lookups |
| openPDS/SafeAnswers | Research proposing answers instead of raw data |
| Rules as code (OpenFisca, OPA) | Executable law and policy |
| Nuclear material accountancy | Balance tests with stated measurement error |

So "answers, not data" is **not new**, nor is the balance test.

What may be new is the combination: **one small question contract, the same for a house and a harbour, joining a versioned rule, the evidence grade, the uncertainty and a receipt the owner can see.** Call it a profile over existing standards.

## 2. The smallest data model

Five records:

1. **Thing**: `id, type, owner, steward, partOf, connectedTo, locatedAt, validFrom, validTo`
2. **Fact**: `thing, property, value, unit, observedAt, receivedAt, source, method, uncertainty, goodUntil, signature`
3. **Flow**: `from, to, what, quantity, unit, start, end, evidence, counterpartyConfirmed`
4. **Rule**: `id, version, legalText, code, inputs, effectiveFrom, effectiveTo, authority`
5. **Question and Answer**: `asker, purpose, legalBasis, ruleVersion, answer, confidence, evidenceGrade, asOf, expires, receipt`

Non-negotiable:

- **Two clocks.** When it was true and when we learned it.
- **Facts are never overwritten**; corrections supersede them.
- **Standard unit codes** (UCUM). "20 t" without gross or net is not a fact.
- **Staleness belongs to the property.** Wall area lasts years; crane position, seconds.
- **"Unknown" is a valid answer.**

| Twin | Things | Flows | Example question |
|---|---|---|---|
| House | Meter, circuits, drain, fence | Power, water, waste | Is peak load within sanction? |
| Vehicle | Body, engine or battery, permit | Fuel or charge, distance | Is it certified for this zone today? |
| Shop | Shelf, cold store, licence | Goods, waste | Was the cold chain kept this week? |
| Factory | Line, tank, stack | Materials, products, by-products | Does solvent balance within error? |
| Harbour | Berth, crane, slot, box, truck | Boxes, vehicles, energy | Can this ship finish before the tide? |

**The balance test needs repair.** It works per conserved quantity, over a period, inside a declared boundary. Factories transform things, so they need a recipe with a yield range. The gap must be compared with combined measurement error. It also misses consistent lies: under-report input and output equally and it balances perfectly. Defence: the **counterparty check**: my "out" must equal your "in".

## 3. Maturity levels

- **L0 Record**: documents and photos.
- **L1 Described**: parts, connections, owner, licences.
- **L2 Measured**: dated facts with sources and staleness.
- **L3 Answerable**: answers rule-bound questions with receipts.
- **L4 Rehearsable**: simulates changes, with published error against what really happened.
- **L5 Acting**: carries out bounded actions, with a human owner and a stop control.

Most houses should stop at L1 or L3. Nothing may claim L4 without a **backtest**.

## 4. Proof without data

| Option | Proves | Cost and readiness | Weakness |
|---|---|---|---|
| Signed attestation | This party said this, unaltered | Cheap, today | Signer can lie |
| Verifiable credential, selective disclosure | An issuer vouched for this field | Moderate, today | Revocation, linkability, issuer trust |
| Zero-knowledge range proof | A committed number is below a limit | Feasible for simple tests; specialist audit | Garbage in, proven garbage out |
| Trusted execution | Known code ran on the data | Moderate; vendor dependence | Side channels, physical attacks, patching |
| Aggregate threshold, added noise | Group totals only | Cheap; needs care | Differencing, small groups |

**Recommendation:** signed attestations and credentials for almost everything; zero-knowledge for a few numeric limits; trusted execution for joint sums between rivals; aggregates for planning. No blockchain: a witnessed append-only log is enough.

Print an **evidence grade** on every answer: A, sealed device plus independent check; B, certified third party; C, owner's device; D, owner's statement. A bare "yes" is theatre.

**How we would break it:**

- **Twenty questions.** Ask "below 5 kW?", then 4, then 3, and the reading is recovered. Fix: approved questions, fixed thresholds, and a question budget across all askers.
- **Refusal leaks.** If only the guilty refuse, refusal is confession.
- **Twin swap.** A genuine credential for a different house. Bind identity to physical inspection.
- **Bypassed meter.** Perfect signature, false reality. Needs balance checks and inspection.
- **Bulk questions.** Ten million lawful questions are surveillance. Rate limits belong in law and code.
- **The receipt log** tips off suspects. Allow delayed notice, with a court-set expiry.

Owner-held cannot mean owner-hosted: few people will run a server. Expect licensed **twin custodians**, with the right to switch, separate keys per customer and no cross-customer queries.

## 5. AI in 2027, 2029, 2031 (all guesses)

- **2027:** Models draft twins from scans and bills, a person confirms; they turn plain questions into approved queries.
- **2029:** Agents negotiate between twins, such as truck slots against crane plans; code enforces the limits. Fake evidence is cheap, so photographs alone lose value.
- **2031:** Routine coordination runs agent to agent; humans set goals and handle exceptions. Main risk: similar agents sharing one mistake.

**Must not:** decide guilt, tax, licence loss or denial of service; invent missing facts; widen their own permissions; infer things about people; obey text found inside a document or twin.

**Plain code instead of a language model:** arithmetic, balances, rule evaluation, access control, signatures, scheduling, safety interlocks. The model may *propose* and *explain*; code *decides and records*. If they disagree, the calculation wins.

## 6. Enterprise architecture

Layers: **sources → edge adapter → fact store → rule and simulation services → question gateway → people and agents**. Identity, audit and keys cut across all. The twin reads control systems through a one-way path; commands return only through the existing operator system.

Integrate, do not replace: a port's terminal, gate, customs and crane systems stay authoritative.

**Starting targets, to be tuned:** gate answers under 2 seconds; planning answers under a minute; operations continue if the twin is down; answers reproducible for their legal retention period; open-format export; replaceable signing methods.

**Failure modes:** stale data shown as live, clock drift, duplicate events, wrong matches, rule bugs applied nationally at once, over-trust in a pretty picture. Run new rules in shadow mode first.

**Spoofed sensors:** signed devices, tamper seals, physical plausibility limits, cross-checks, random inspection. Quarantine suspect facts, never delete them.

## 7. A credible simulator

- **Pure engine.** `state + event + seed → new state`. No three.js, no `Date.now()`, no `Math.random()`. Same seed, same state hash.
- **Event-driven time**; drawing only interpolates. Runs in a Web Worker and headless.
- **Invariants tested at every event:** each box in exactly one place; none floating; cranes never cross; boxes in = out + present.
- **Sanity tests:** compare simple cases with queueing formulas.
- **Planner:** generate candidate plans, simulate each over many seeds, keep the best under stated weights, against a named baseline such as first-come-first-served, using the same seeds for every plan. Show rejected plans and why.
- **Uncertainty:** show ranges and live-computed counts ("better in N of 50 futures"), never one heroic number. Overlap means "no clear difference".
- **Honesty panel:** invented data, assumptions, what is not modelled.

A port operator will first ask about **rehandles**, quay crane rate, yard occupancy and truck turn time. Get those right before polishing water.

## 8. Features to add

1. **Answer card**: answer, evidence grade, age, rule version, receipt.
2. **Attack mode**: spoof a sensor and watch the balance and counterparty checks catch it.
3. **Policy diff**: run old and new rules on the same day.
4. **Time scrubber**: what we knew then.
5. **Question budget meter.**
6. **Break it**: close a crane, a berth or the rail link, and re-plan.
7. **Shareable scenario link** carrying seed and settings.

## 9. Motions

1. **"Proof" shall never appear without an evidence grade; the framework claims traceable answers, not truth.**
2. **The red line becomes: twin things, and treat any reading fine enough to reveal a person's life as personal data.**
3. **No language model shall decide, calculate or control anything in the framework or the simulator; the seeded engine and its passing tests are finished before visual polish begins.**
